# SharePlate: Food Waste Rescue Platform

*HackXpress 2026 | Theme: WebXpress – Web Applications, Portals & Productivity Solutions*

SharePlate is a web prototype that helps share surplus food. Marriage halls, hotels, bakeries and other donors often have good food left over. SharePlate shows how they could list it so that NGOs and volunteers can find and claim it before it expires.

## Problem Statement
- Edible food goes unused after events, meals or daily sales.
- Information about it is often scattered across calls and chat groups.
- Food has a short usable time, so delays matter.

## Objectives
- Show available surplus food in one place.
- Make donating and claiming food simple.
- Highlight food that is close to expiry.
- Help users understand the possible impact of sharing meals.

## Website Features
The website currently runs on sample data inside the browser.

| Feature | What it does |
|---|---|
| Food feed | Shows cards with donor, category, servings, location and image |
| Donation form | Adds a new listing to the feed |
| Filters | All, Veg, Non-Veg, Urgent (2 hours or less) and Bulk (50+ servings) |
| Expiry countdown | Counts down the time left for available food |
| Pickup request | Simulates volunteer assignment and marks the item claimed |
| Impact calculator | Estimates CO₂, water and money value |
| Pop-up messages | Confirms user actions |

Listings added on the website are lost when the page is refreshed.

## How It Works
1. A donor fills in the food details.
2. The listing appears in the feed.
3. A user filters the feed to find suitable food.
4. The user requests a pickup.
5. The listing status changes to claimed.

## Impact Estimates
These are fixed, illustrative values, not measured results.

| Measure | Formula | For 10 meals |
|---|---|---|
| CO₂ | meals × 0.45 kg | 4.5 kg |
| Water | meals × 180 L | 1,800 L |
| Value | meals × ₹100 | ₹1,000 |

## Backend API
A Flask and MySQL API is included. *It is not yet connected to the website.*

*User roles:* donor, NGO, volunteer and admin.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check that the API is running |
| POST | /api/register | Create an account |
| POST | /api/login, /api/logout | Sign in and out |
| GET | /api/me | Current user |
| GET, POST | /api/donations | Search or add donations |
| POST | /api/donations/<id>/claim | Claim food |
| GET | /api/my/donations, /api/my/claims | Personal history |
| PATCH | /api/claims/<id>/status | Update pickup or delivery |
| GET | /api/notifications | View notifications |
| PATCH | /api/notifications/<id>/read | Mark as read |
| GET | /api/admin/summary, /api/admin/users | Admin data |
| PATCH | /api/admin/users/<id> | Enable or disable a user |
| GET | /api/admin/report.csv | Download the donation report |

## Database
| Table | Stores |
|---|---|
| users | Accounts, roles and hashed passwords |
| donations | Food details, expiry and status |
| claims | Who claimed food and pickup progress |
| notifications | Messages for users |

## Technologies Used
- *Frontend:* HTML, CSS, Tailwind CSS, JavaScript
- *Backend:* Python, Flask
- *Database:* MySQL
- *Resources:* Font Awesome, Google Fonts, Unsplash images

## Project Structure

backend/     Flask API, configuration and requirements
database/    shareplate.sql
frontend/    index.html, css, js

index.html uses its own inline styles and scripts. The files in css/ and js/ are separated copies that the page does not load.

## How to Run

### Website
Open frontend/index.html in a browser. An internet connection is needed.

### Backend
1. Install Python and MySQL.
2. Run database/shareplate.sql in MySQL.
3. Open a terminal in backend and run pip install -r requirements.txt.
4. Set your values in the same terminal. The code does not load a .env file by itself.

   Windows Command Prompt:
   
   set MYSQL_PASSWORD=your_password
   set SECRET_KEY=your_long_secret
   
   macOS or Linux:
   
   export MYSQL_PASSWORD=your_password
   export SECRET_KEY=your_long_secret
   
5. Run python app.py.
6. Open http://127.0.0.1:5000/api/health.

## Current Limitations
- The website and API are not connected.
- Volunteer assignment and NGO notification messages on the website are simulated.
- The API needs stronger permission checks, input validation and CSRF protection before real use.
- There is no live location tracking or food safety verification.

## Future Enhancements
- Connect the website to the API.
- Add login screens and role-based dashboards.
- Add real notifications and live status updates.
- Add food safety checks and verified pickups.
- Deploy the application online.

## Team Members
1. Veeralakshmi M
2. Varsha B
3. Sajeetha P
4. Padma sree N
5. Tanu sree
6. Dharshini
