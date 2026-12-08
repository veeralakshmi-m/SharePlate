// SharePlate application interactions and data
// High Quality Unsplash Images for Cards
        const cardImages = [
            "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop"
        ];

        // Mock Initial Surplus Food Data
        let foodItems = [
            {
                id: 1,
                title: "Royal South Indian Marriage Buffet",
                donor: "Royal Marriage Hall",
                type: "Marriage Hall",
                category: "Veg",
                servings: 85,
                expiresInSeconds: 5400, // 1 hr 30 mins (Urgent)
                location: "Anna Nagar, Chennai",
                image: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?q=80&w=800&auto=format&fit=crop",
                status: "Available"
            },
            {
                id: 2,
                title: "Gourmet Chicken Biryani & Starters",
                donor: "Grand Palace Hotel",
                type: "Hotel / Resort",
                category: "Non-Veg",
                servings: 40,
                expiresInSeconds: 3200, // ~53 mins (Urgent)
                location: "T.Nagar, Chennai",
                image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop",
                status: "Available"
            },
            {
                id: 3,
                title: "Freshly Baked Bread Rolls & Pastries",
                donor: "Crown Bakery & Cafe",
                type: "Restaurant / Cafe",
                category: "Veg",
                servings: 30,
                expiresInSeconds: 10800, // 3 Hours
                location: "Velachery, Chennai",
                image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop",
                status: "Available"
            }
        ];

        let activeFilter = 'all';

        // Page Initialization
        window.addEventListener('DOMContentLoaded', () => {
            renderFeed();
            startCountdownTimer();
            initCalculator();
        });

        // Render Cards onto Feed
        function renderFeed() {
            const grid = document.getElementById('foodGrid');
            const emptyState = document.getElementById('emptyState');
            
            grid.innerHTML = '';

            let filtered = foodItems.filter(item => {
                if (activeFilter === 'all') return true;
                if (activeFilter === 'urgent') return item.expiresInSeconds <= 7200; // < 2 hours
                if (activeFilter === 'bulk') return item.servings >= 50;
                return item.category === activeFilter;
            });

            if (filtered.length === 0) {
                emptyState.classList.remove('hidden');
                return;
            } else {
                emptyState.classList.add('hidden');
            }

            filtered.forEach(item => {
                const isUrgent = item.expiresInSeconds <= 7200;
                const isClaimed = item.status !== 'Available';

                const hours = Math.floor(item.expiresInSeconds / 3600);
                const mins = Math.floor((item.expiresInSeconds % 3600) / 60);
                const secs = item.expiresInSeconds % 60;
                const timeString = `${hours > 0 ? hours + 'h ' : ''}${mins}m ${secs}s`;

                const fallbackImg = cardImages[Math.floor(Math.random() * cardImages.length)];

                const cardHtml = `
                    <div class="glass-card rounded-2xl overflow-hidden flex flex-col justify-between relative border border-royalgold-600/25 ${isUrgent && !isClaimed ? 'urgent-glow' : ''}">
                        
                        <div>
                            <!-- Card Image Banner -->
                            <div class="relative h-48 w-full overflow-hidden">
                                <img src="${item.image || fallbackImg}" 
                                     onerror="this.src='${fallbackImg}'"
                                     alt="${item.title}" 
                                     class="w-full h-full object-cover transition-transform duration-500 hover:scale-105">
                                <div class="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent"></div>

                                <!-- Category Badge -->
                                <span class="absolute top-3 left-3 px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md ${item.category === 'Veg' ? 'bg-navy-950/80 text-emerald-300 border border-emerald-500/40' : 'bg-navy-950/80 text-coral-300 border border-coral-500/40'}">
                                    <i class="fa-solid ${item.category === 'Veg' ? 'fa-leaf' : 'fa-drumstick-bite'} mr-1"></i>
                                    ${item.category}
                                </span>

                                <!-- Expiry Badge -->
                                <span class="absolute top-3 right-3 px-3 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md ${isUrgent ? 'bg-coral-950/85 text-coral-300 border border-coral-500/50' : 'bg-navy-950/85 text-royalgold-400 border border-royalgold-500/40'}" id="timer-${item.id}">
                                    <i class="fa-solid fa-clock mr-1"></i> ${timeString}
                                </span>
                            </div>

                            <div class="p-5">
                                <span class="text-[10px] uppercase font-bold text-slate-300 block mb-1">${item.donor} (${item.type})</span>
                                <h3 class="text-base font-bold text-white mb-4 line-clamp-1">${item.title}</h3>

                                <div class="grid grid-cols-2 gap-3 mb-4 bg-navy-900/90 p-3 rounded-xl border border-royalgold-600/20 text-xs">
                                    <div>
                                        <span class="text-slate-400 block text-[9px] uppercase font-bold">Quantity</span>
                                        <span class="text-royalgold-400 font-extrabold text-sm">${item.servings} Servings</span>
                                    </div>
                                    <div>
                                        <span class="text-slate-400 block text-[9px] uppercase font-bold">Location</span>
                                        <span class="text-slate-200 font-bold text-xs truncate block">${item.location}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="p-5 pt-0">
                            ${isClaimed ? `
                                <button disabled class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-navy-800/90 text-slate-400 border border-slate-700/50 cursor-not-allowed">
                                    <i class="fa-solid fa-check mr-1"></i> Claimed / In Transit
                                </button>
                            ` : `
                                <button onclick="claimFood(${item.id})" class="btn-shimmer w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-navy-950 bg-royalgold-400 hover:bg-royalgold-300 transition-all shadow-md shadow-royalgold-500/20 flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-hand-holding-heart"></i> Request Express Pickup
                                </button>
                            `}
                        </div>

                    </div>
                `;
                grid.innerHTML += cardHtml;
            });
        }

        // Ticking Countdown Logic
        function startCountdownTimer() {
            setInterval(() => {
                foodItems.forEach(item => {
                    if (item.expiresInSeconds > 0 && item.status === 'Available') {
                        item.expiresInSeconds--;
                        const timerElem = document.getElementById(`timer-${item.id}`);
                        if (timerElem) {
                            const hours = Math.floor(item.expiresInSeconds / 3600);
                            const mins = Math.floor((item.expiresInSeconds % 3600) / 60);
                            const secs = item.expiresInSeconds % 60;
                            timerElem.innerHTML = `<i class="fa-solid fa-clock mr-1"></i> ${hours > 0 ? hours + 'h ' : ''}${mins}m ${secs}s`;
                        }
                    }
                });
            }, 1000);
        }

        // Filter Feed Tabs
        function filterFeed(filter) {
            activeFilter = filter;
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('bg-royalgold-400', 'text-navy-950', 'font-bold');
                btn.classList.add('text-slate-300');
            });
            const activeBtn = document.getElementById(`filter-${filter}`);
            if (activeBtn) {
                activeBtn.classList.add('bg-royalgold-400', 'text-navy-950', 'font-bold');
                activeBtn.classList.remove('text-slate-300');
            }
            renderFeed();
        }

        // Modal Controls
        function openDonateModal() {
            document.getElementById('donateModal').classList.remove('hidden');
        }
        function closeDonateModal() {
            document.getElementById('donateModal').classList.add('hidden');
        }

        // Handle Post Food Form Submit
        function handleDonateSubmit(e) {
            e.preventDefault();

            const donorName = document.getElementById('donorName').value;
            const donorType = document.getElementById('donorType').value;
            const foodTitle = document.getElementById('foodTitle').value;
            const foodCategory = document.getElementById('foodCategory').value;
            const foodServings = parseInt(document.getElementById('foodServings').value);
            const foodHours = parseInt(document.getElementById('foodHours').value);
            const pickupAddress = document.getElementById('pickupAddress').value;
            const photoUrl = document.getElementById('foodPhotoUrl').value;

            const newItem = {
                id: Date.now(),
                title: foodTitle,
                donor: donorName,
                type: donorType,
                category: foodCategory,
                servings: foodServings,
                expiresInSeconds: foodHours * 3600,
                location: pickupAddress,
                image: photoUrl || cardImages[0],
                status: "Available"
            };

            foodItems.unshift(newItem);
            renderFeed();
            closeDonateModal();
            document.getElementById('donateForm').reset();

            // Update Counter Stat
            const mealsElem = document.getElementById('counterMeals');
            const currentMeals = parseInt(mealsElem.textContent.replace(/[^0-9]/g, ''));
            mealsElem.textContent = (currentMeals + foodServings).toLocaleString() + "+";

            showToast("Surplus meal posted! Nearby NGOs notified in real-time.");
        }

        // Claim Route Tracker Simulation
        function claimFood(id) {
            const item = foodItems.find(f => f.id === id);
            if (!item) return;

            document.getElementById('claimPickupLoc').textContent = item.location;
            document.getElementById('claimModal').classList.remove('hidden');

            document.getElementById('trackProgress').style.width = '0%';
            document.getElementById('step2Dot').className = 'w-8 h-8 rounded-full bg-navy-800 text-slate-400 flex items-center justify-center text-xs font-bold transition-colors';
            document.getElementById('step3Dot').className = 'w-8 h-8 rounded-full bg-navy-800 text-slate-400 flex items-center justify-center text-xs font-bold transition-colors';
            document.getElementById('volunteerName').textContent = 'Assigning nearby volunteer...';

            setTimeout(() => {
                document.getElementById('trackProgress').style.width = '50%';
                document.getElementById('step2Dot').className = 'w-8 h-8 rounded-full bg-royalgold-400 text-navy-950 flex items-center justify-center text-xs font-bold transition-colors';
                document.getElementById('volunteerName').textContent = 'Karthik R. (Akshaya Trust NGO)';
            }, 1000);

            setTimeout(() => {
                document.getElementById('trackProgress').style.width = '100%';
                document.getElementById('step3Dot').className = 'w-8 h-8 rounded-full bg-royalgold-400 text-navy-950 flex items-center justify-center text-xs font-bold transition-colors';
                item.status = "Claimed";
                renderFeed();
                showToast("Volunteer assigned & dispatched for pickup!");
            }, 2200);
        }

        function closeClaimModal() {
            document.getElementById('claimModal').classList.add('hidden');
        }

        function copyContactInfo() {
            const loc = document.getElementById('claimPickupLoc').textContent;
            navigator.clipboard.writeText(loc);
            showToast("Address copied to clipboard!");
        }

        // Environmental Calculator Slider Listener
        function initCalculator() {
            const slider = document.getElementById('mealSlider');
            const sliderVal = document.getElementById('sliderValue');
            const calcCo2 = document.getElementById('calcCo2');
            const calcWater = document.getElementById('calcWater');
            const calcValue = document.getElementById('calcValue');

            slider.addEventListener('input', (e) => {
                const val = e.target.value;
                sliderVal.textContent = `${val} Meals`;
                
                const co2 = (val * 0.45).toFixed(1);
                const water = (val * 180).toLocaleString();
                const rupee = (val * 100).toLocaleString();

                calcCo2.textContent = `${co2} kg`;
                calcWater.textContent = `${water} L`;
                calcValue.textContent = `₹${rupee}`;
            });
        }

        // Toast Notification System
        function showToast(message) {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = 'glass-panel p-4 rounded-2xl shadow-2xl border border-royalgold-500/40 text-xs text-white flex items-center gap-3 pointer-events-auto transition-all duration-300 transform translate-x-10 opacity-0';
            toast.innerHTML = `
                <div class="w-7 h-7 rounded-lg bg-royalgold-500/20 text-royalgold-400 flex items-center justify-center shrink-0 border border-royalgold-500/30">
                    <i class="fa-solid fa-circle-check"></i>
                </div>
                <span>${message}</span>
            `;
            container.appendChild(toast);

            setTimeout(() => {
                toast.classList.remove('translate-x-10', 'opacity-0');
            }, 10);

            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-x-10');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }
