from datetime import datetime, timedelta
from functools import wraps
from flask import Flask, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from mysql.connector import IntegrityError
from config import Config
from db import get_connection

app = Flask(__name__)
app.config.from_object(Config)


def query(sql, params=(), one=False, commit=False):
    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute(sql, params)
        result = cur.fetchone() if one else cur.fetchall()
        if commit:
            conn.commit()
        return result
    finally:
        cur.close()
        conn.close()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("user_id"):
            return jsonify(error="Please log in first."), 401
        return fn(*args, **kwargs)
    return wrapper


def roles_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if session.get("role") not in roles:
                return jsonify(error="You do not have permission for this action."), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def notify(user_id, message):
    query("INSERT INTO notifications(user_id, message) VALUES(%s,%s)", (user_id, message), commit=True)


@app.get("/api/health")
def health():
    return jsonify(status="ok", project="SharePlate API")


@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    name, email = (data.get("name") or "").strip(), (data.get("email") or "").strip().lower()
    password, role = data.get("password") or "", data.get("role") or "ngo"
    if not name or not email or len(password) < 8:
        return jsonify(error="Name, email and a password of at least 8 characters are required."), 400
    if role not in ("donor", "ngo", "volunteer"):
        return jsonify(error="Choose donor, ngo or volunteer as the account type."), 400
    try:
        query("INSERT INTO users(name,email,password_hash,role) VALUES(%s,%s,%s,%s)",
              (name,email,generate_password_hash(password),role), commit=True)
    except IntegrityError:
        return jsonify(error="That email address is already registered."), 409
    return jsonify(message="Registration successful. You can now log in."), 201


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email, password = (data.get("email") or "").strip().lower(), data.get("password") or ""
    user = query("SELECT id,name,email,password_hash,role FROM users WHERE email=%s AND is_active=1", (email,), one=True)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify(error="Invalid email or password."), 401
    session.clear()
    session.update(user_id=user["id"], name=user["name"], role=user["role"])
    return jsonify(user={k:user[k] for k in ("id","name","email","role")})


@app.post("/api/logout")
@login_required
def logout():
    session.clear()
    return jsonify(message="Logged out.")


@app.get("/api/me")
@login_required
def me():
    return jsonify(id=session["user_id"], name=session["name"], role=session["role"])


@app.get("/api/donations")
def list_donations():
    category = request.args.get("category")
    search = request.args.get("q", "").strip()
    sql = """SELECT d.id,d.title,d.description,d.category,d.servings,d.pickup_address,d.photo_url,
             d.expiry_at,d.status,u.name AS donor_name FROM donations d JOIN users u ON u.id=d.donor_id
             WHERE d.status='available' AND d.expiry_at > NOW()"""
    params=[]
    if category in ("Veg", "Non-Veg"):
        sql += " AND d.category=%s"; params.append(category)
    if search:
        sql += " AND (d.title LIKE %s OR d.pickup_address LIKE %s)"; params.extend([f"%{search}%",f"%{search}%"])
    sql += " ORDER BY d.created_at DESC"
    return jsonify(items=query(sql,tuple(params)))


@app.post("/api/donations")
@roles_required("donor", "admin")
def create_donation():
    data=request.get_json(silent=True) or {}
    required=["title","category","servings","pickup_address","expiry_hours"]
    if any(data.get(k) in (None, "") for k in required):
        return jsonify(error="Please complete all required donation fields."),400
    if data["category"] not in ("Veg","Non-Veg"):
        return jsonify(error="Category must be Veg or Non-Veg."),400
    try:
        servings=int(data["servings"]); hours=float(data["expiry_hours"])
        if servings < 1 or not 0.25 <= hours <= 48: raise ValueError()
    except (TypeError,ValueError):
        return jsonify(error="Servings must be positive and expiry must be between 0.25 and 48 hours."),400
    query("""INSERT INTO donations(donor_id,title,description,category,servings,pickup_address,photo_url,expiry_at)
              VALUES(%s,%s,%s,%s,%s,%s,%s,DATE_ADD(NOW(), INTERVAL %s HOUR))""",
          (session["user_id"],data["title"].strip(),data.get("description",""),data["category"],servings,
           data["pickup_address"].strip(),data.get("photo_url"),hours),commit=True)
    return jsonify(message="Food donation posted."),201


@app.post("/api/donations/<int:donation_id>/claim")
@roles_required("ngo", "volunteer", "admin")
def claim_donation(donation_id):
    donation=query("SELECT id,donor_id,status,title FROM donations WHERE id=%s AND expiry_at>NOW()",(donation_id,),one=True)
    if not donation or donation["status"] != "available":
        return jsonify(error="This donation is no longer available."),409
    try:
        query("INSERT INTO claims(donation_id,claimer_id,status) VALUES(%s,%s,'requested')",(donation_id,session["user_id"]),commit=True)
        query("UPDATE donations SET status='claimed' WHERE id=%s AND status='available'",(donation_id,),commit=True)
    except IntegrityError:
        return jsonify(error="This donation has already been claimed."),409
    notify(donation["donor_id"],f"Your donation '{donation['title']}' has been requested.")
    return jsonify(message="Pickup request submitted."),201


@app.get("/api/my/claims")
@login_required
def my_claims():
    rows=query("""SELECT c.id AS claim_id,c.status AS claim_status,c.created_at,d.title,d.pickup_address,
                 d.servings,d.category,d.id AS donation_id FROM claims c JOIN donations d ON d.id=c.donation_id
                 WHERE c.claimer_id=%s ORDER BY c.created_at DESC""",(session["user_id"],))
    return jsonify(items=rows)


@app.get("/api/my/donations")
@roles_required("donor", "admin")
def my_donations():
    return jsonify(items=query("SELECT * FROM donations WHERE donor_id=%s ORDER BY created_at DESC",(session["user_id"],)))


@app.patch("/api/claims/<int:claim_id>/status")
@roles_required("volunteer", "admin")
def update_claim(claim_id):
    data=request.get_json(silent=True) or {}; status=data.get("status")
    if status not in ("picked_up","delivered","cancelled"):
        return jsonify(error="Status must be picked_up, delivered or cancelled."),400
    claim=query("SELECT c.id,c.claimer_id,d.donor_id,d.title,d.id AS donation_id FROM claims c JOIN donations d ON d.id=c.donation_id WHERE c.id=%s",(claim_id,),one=True)
    if not claim: return jsonify(error="Claim not found."),404
    query("UPDATE claims SET status=%s,updated_at=NOW() WHERE id=%s",(status,claim_id),commit=True)
    if status=="delivered": query("UPDATE donations SET status='completed' WHERE id=%s",(claim["donation_id"],),commit=True)
    notify(claim["donor_id"],f"Pickup update for '{claim['title']}': {status.replace('_',' ')}.")
    return jsonify(message="Claim status updated.")


@app.get("/api/notifications")
@login_required
def notifications():
    return jsonify(items=query("SELECT id,message,is_read,created_at FROM notifications WHERE user_id=%s ORDER BY created_at DESC LIMIT 100",(session["user_id"],)))


@app.patch("/api/notifications/<int:notification_id>/read")
@login_required
def read_notification(notification_id):
    query("UPDATE notifications SET is_read=1 WHERE id=%s AND user_id=%s",(notification_id,session["user_id"]),commit=True)
    return jsonify(message="Notification marked as read.")


@app.get("/api/admin/summary")
@roles_required("admin")
def admin_summary():
    data=query("""SELECT (SELECT COUNT(*) FROM users) AS users,
                 (SELECT COUNT(*) FROM donations) AS donations,
                 (SELECT COALESCE(SUM(servings),0) FROM donations WHERE status='completed') AS meals_rescued,
                 (SELECT COUNT(*) FROM claims WHERE status IN ('requested','picked_up')) AS active_claims""",one=True)
    by_status=query("SELECT status,COUNT(*) AS total FROM donations GROUP BY status")
    return jsonify(summary=data,donations_by_status=by_status)


@app.get("/api/admin/users")
@roles_required("admin")
def admin_users():
    return jsonify(items=query("SELECT id,name,email,role,is_active,created_at FROM users ORDER BY created_at DESC"))


@app.patch("/api/admin/users/<int:user_id>")
@roles_required("admin")
def admin_update_user(user_id):
    data=request.get_json(silent=True) or {}
    if "is_active" not in data: return jsonify(error="is_active is required."),400
    query("UPDATE users SET is_active=%s WHERE id=%s",(1 if data["is_active"] else 0,user_id),commit=True)
    return jsonify(message="User account updated.")


@app.get("/api/admin/report.csv")
@roles_required("admin")
def report_csv():
    from flask import Response
    rows=query("SELECT d.id,d.title,u.name AS donor,d.category,d.servings,d.pickup_address,d.status,d.created_at FROM donations d JOIN users u ON u.id=d.donor_id ORDER BY d.created_at DESC")
    import csv,io
    output=io.StringIO(); writer=csv.DictWriter(output,fieldnames=list(rows[0].keys()) if rows else ["id","title","donor","category","servings","pickup_address","status","created_at"])
    writer.writeheader(); writer.writerows(rows)
    return Response(output.getvalue(),mimetype="text/csv",headers={"Content-Disposition":"attachment; filename=shareplate-donations.csv"})


@app.errorhandler(404)
def not_found(_): return jsonify(error="API endpoint not found."),404

@app.errorhandler(500)
def server_error(_): return jsonify(error="Unexpected server error. Check the server log."),500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
