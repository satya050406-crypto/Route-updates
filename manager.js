document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const passwordInput = document.getElementById('password-input');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');

    const addRouteBtn = document.getElementById('add-route-btn');
    const routeList = document.getElementById('route-list');

    const defaultPricing = {
        'lucknow-delhi': [
            { size: '10 ft Truck', price: '₹25,000', icon: 'truck' },
            { size: '14 ft Truck', price: '₹31,000', icon: 'truck' },
            { size: '19 ft Truck', price: '₹37,500', icon: 'truck' },
            { size: '22 ft Truck', price: '₹44,000', icon: 'truck' }
        ]
    };

    // --- Authentication ---
    loginBtn.addEventListener('click', () => {
        if (passwordInput.value === '05040608') {
            loginSection.style.display = 'none';
            dashboardSection.style.display = 'block';
            loadRoutes();
        } else {
            loginError.style.display = 'block';
        }
    });

    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') loginBtn.click();
    });

    // --- Rate Management ---
    function getStoredPricing() {
        const stored = localStorage.getItem('om_packer_rates');
        return stored ? JSON.parse(stored) : defaultPricing;
    }

    function savePricing(data) {
        localStorage.setItem('om_packer_rates', JSON.stringify(data));
        loadRoutes();
    }

    function loadRoutes() {
        const pricingData = getStoredPricing();
        routeList.innerHTML = '';

        Object.keys(pricingData).forEach(routeKey => {
            const parts = routeKey.split('-');
            const pickup = parts[0];
            const drop = parts[1];
            const loadType = parts[2] || 'full'; // Default to full for old data

            const row = document.createElement('div');
            row.className = 'route-list-item';
            row.innerHTML = `
                <div>
                    <strong>${capitalize(pickup)} to ${capitalize(drop)}</strong> 
                    <span style="background: ${loadType === 'part' ? '#e17055' : '#00b894'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; text-transform: uppercase; margin-left: 8px;">
                        ${loadType} Load
                    </span>
                    <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">
                        10ft: ${pricingData[routeKey][0].price} | 
                        14ft: ${pricingData[routeKey][1].price} | 
                        19ft: ${pricingData[routeKey][2].price} | 
                        22ft: ${pricingData[routeKey][3].price}
                    </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="primary-btn btn-sm" style="padding: 0.4rem 0.8rem;" onclick="editRoute('${routeKey}')">Edit</button>
                    <button class="danger-btn" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;" onclick="deleteRoute('${routeKey}')">Delete</button>
                </div>
            `;
            routeList.appendChild(row);
        });
    }

    window.editRoute = function(routeKey) {
        const pricingData = getStoredPricing();
        const route = pricingData[routeKey];
        const parts = routeKey.split('-');
        const pickup = parts[0];
        const drop = parts[1];
        const loadType = parts[2] || 'full';

        document.getElementById('new-pickup').value = capitalize(pickup);
        document.getElementById('new-drop').value = capitalize(drop);
        document.getElementById('rate-10ft').value = route[0].price;
        document.getElementById('rate-14ft').value = route[1].price;
        document.getElementById('rate-19ft').value = route[2].price;
        document.getElementById('rate-22ft').value = route[3].price;

        // Select the correct load type
        document.querySelector(`input[name="load-type"][value="${loadType}"]`).checked = true;

        addRouteBtn.innerHTML = 'Update Route';
        addRouteBtn.classList.add('editing');
        
        // Scroll to form
        document.querySelector('.admin-box').scrollIntoView({ behavior: 'smooth' });
    };

    window.deleteRoute = function(routeKey) {
        if (confirm('Are you sure you want to delete this route?')) {
            const data = getStoredPricing();
            delete data[routeKey];
            savePricing(data);
        }
    };

    addRouteBtn.addEventListener('click', () => {
        const pickup = document.getElementById('new-pickup').value.trim().toLowerCase();
        const drop = document.getElementById('new-drop').value.trim().toLowerCase();
        const loadType = document.querySelector('input[name="load-type"]:checked').value;
        
        const rates = [
            { size: '10 ft Truck', price: document.getElementById('rate-10ft').value.trim() || '₹0', icon: 'truck' },
            { size: '14 ft Truck', price: document.getElementById('rate-14ft').value.trim() || '₹0', icon: 'truck' },
            { size: '19 ft Truck', price: document.getElementById('rate-19ft').value.trim() || '₹0', icon: 'truck' },
            { size: '22 ft Truck', price: document.getElementById('rate-22ft').value.trim() || '₹0', icon: 'truck' }
        ];

        if (!pickup || !drop) {
            alert('Enter both cities');
            return;
        }

        const data = getStoredPricing();
        const routeKey = `${pickup}-${drop}-${loadType}`;
        data[routeKey] = rates;
        savePricing(data);

        // Clear forms
        document.getElementById('new-pickup').value = '';
        document.getElementById('new-drop').value = '';
        document.getElementById('rate-10ft').value = '';
        document.getElementById('rate-14ft').value = '';
        document.getElementById('rate-19ft').value = '';
        document.getElementById('rate-22ft').value = '';
        
        addRouteBtn.innerHTML = 'Add Route';
        addRouteBtn.classList.remove('editing');
        
        alert('Route saved successfully!');
    });

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
});
