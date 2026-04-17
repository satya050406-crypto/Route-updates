document.addEventListener('DOMContentLoaded', () => {
    const getPriceBtn = document.getElementById('get-price-btn');
    const resultsPanel = document.getElementById('results-panel');
    const pricingGrid = document.getElementById('pricing-grid');
    const routeDisplay = document.getElementById('route-display');
    const whatsappBtn = document.getElementById('whatsapp-btn');
    const pickupInput = document.getElementById('pickup-city');
    const dropInput = document.getElementById('drop-city');

    const defaultPricing = {
        'lucknow-delhi': [
            { size: '10 ft Truck', price: '₹25,000', icon: 'truck' },
            { size: '14 ft Truck', price: '₹31,000', icon: 'truck' },
            { size: '19 ft Truck', price: '₹37,500', icon: 'truck' },
            { size: '22 ft Truck', price: '₹44,000', icon: 'truck' }
        ]
    };

    // Load from localStorage or use defaults
    const getStoredPricing = () => {
        const stored = localStorage.getItem('om_packer_rates');
        return stored ? JSON.parse(stored) : defaultPricing;
    };

    const pricingData = getStoredPricing();

    getPriceBtn.addEventListener('click', () => {
        const pickup = pickupInput.value.trim().toLowerCase();
        const drop = dropInput.value.trim().toLowerCase();
        const loadType = document.querySelector('input[name="staff-load-type"]:checked').value;
        const routeKey = `${pickup}-${drop}-${loadType}`;

        if (!pickup || !drop) {
            alert('Please enter both Pickup and Drop cities.');
            return;
        }

        // Show loading state
        getPriceBtn.innerHTML = '<span>Calculating...</span>';
        getPriceBtn.disabled = true;

        setTimeout(() => {
            if (pricingData[routeKey]) {
                displayResults(pickup, drop, pricingData[routeKey], loadType);
            } else if (pickup === 'lucknow' && drop === 'delhi' && loadType === 'full') {
                // Secondary check for partial matches if needed
                displayResults(pickup, drop, pricingData['lucknow-delhi'], 'full');
            } else {
                alert(`No ${loadType} load rates found for this route. Contact support for a custom quote.`);
            }

            getPriceBtn.innerHTML = '<span>Get Price</span><i data-lucide="arrow-right"></i>';
            getPriceBtn.disabled = false;
            lucide.createIcons();
        }, 800);
    });

    function displayResults(pickup, drop, rates, loadType) {
        // Clear previous results
        pricingGrid.innerHTML = '';
        
        // Update route display
        routeDisplay.innerHTML = `${capitalize(pickup)} to ${capitalize(drop)} <span class="badge" style="background: ${loadType === 'part' ? '#e17055' : '#00b894'}; color: white; padding: 2px 10px; border-radius: 50px; font-size: 0.8rem; text-transform: uppercase;">${loadType} Load</span>`;

        // Create cards
        rates.forEach((rate, index) => {
            const card = document.createElement('div');
            card.className = 'price-card';
            card.style.animation = `slideUp 0.5s ease-out ${index * 0.1}s forwards`;
            card.style.opacity = '0';
            
            card.innerHTML = `
                <div class="truck-icon">
                    <i data-lucide="${rate.icon}"></i>
                </div>
                <div style="font-size: 0.7rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700; margin-bottom: 4px;">${loadType} load</div>
                <h3>${rate.size}</h3>
                <div class="price-amount">${rate.price}</div>
            `;
            pricingGrid.appendChild(card);
        });

        // Update WhatsApp link
        const message = encodeURIComponent(`Hi, I'm interested in the transportation rate for ${capitalize(pickup)} to ${capitalize(drop)}. Please provide more details.`);
        whatsappBtn.href = `https://wa.me/91XXXXXXXXXX?text=${message}`; // Placeholder phone number

        // Show panel
        resultsPanel.classList.remove('hidden');

        // Smooth scroll to results
        resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Re-initialize icons for new elements
        lucide.createIcons();
    }

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
});
