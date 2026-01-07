// Screen navigation
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show selected screen
    const targetScreen = document.getElementById(screenId + '-screen');
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

// Initialize menu items
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        const screen = this.getAttribute('data-screen');
        showScreen(screen);
    });
});

// Material selection
document.querySelectorAll('.material-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.material-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

// Brand selection
document.querySelectorAll('.brand-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.brand-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
    });
});

// Profile selection
document.querySelectorAll('.profile-icon').forEach(icon => {
    icon.addEventListener('click', function() {
        document.querySelectorAll('.profile-icon').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
    });
});

// Type selector (Deraza/Eshik/Fortchka)
document.querySelectorAll('.type-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.type-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
    });
});

// Style selection
document.querySelectorAll('.style-item').forEach(item => {
    item.addEventListener('click', function() {
        const stylePreview = this.querySelector('.window-frame').cloneNode(true);
        const previewArea = document.getElementById('preview-area');
        if (previewArea) {
            previewArea.innerHTML = '';
            previewArea.appendChild(stylePreview);
            stylePreview.style.width = '80%';
            stylePreview.style.height = '80%';
        }
    });
});

// Window style buttons
document.querySelectorAll('.window-style-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.window-style-btn').forEach(b => {
            b.style.backgroundColor = '#ffffff';
            b.style.color = '#2196F3';
        });
        this.style.backgroundColor = '#2196F3';
        this.style.color = '#ffffff';
    });
});

// Order controls
function setupOrderControls() {
    document.querySelectorAll('.order-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const orderItem = this.closest('.order-item');
            const quantityEl = orderItem.querySelector('.order-quantity');
            const priceEl = orderItem.querySelector('.order-price');
            
            if (this.textContent === '+') {
                let qty = parseInt(quantityEl.textContent.replace('x', ''));
                qty++;
                quantityEl.textContent = 'x' + qty;
                updateOrderPrice(orderItem, qty);
                saveOrders();
            } else if (this.textContent === '-') {
                let qty = parseInt(quantityEl.textContent.replace('x', ''));
                if (qty > 1) {
                    qty--;
                    quantityEl.textContent = 'x' + qty;
                    updateOrderPrice(orderItem, qty);
                    saveOrders();
                }
            } else if (this.classList.contains('delete')) {
                if (confirm('Bu buyurtmani o\'chirishni xohlaysizmi?')) {
                    orderItem.remove();
                    saveOrders();
                }
            } else if (this.textContent === '📋') {
                // Show order details
                showOrderDetails(orderItem);
            }
        });
    });
}

function updateOrderPrice(orderItem, quantity) {
    const priceText = orderItem.querySelector('.order-price div:first-child').textContent;
    const basePrice = parseFloat(priceText.replace(/[^\d]/g, '')) || 0;
    const basePriceUSD = parseFloat(orderItem.querySelector('.order-price div:last-child').textContent.replace(/[^\d.]/g, '')) || 0;
    
    const newPrice = basePrice * quantity;
    const newPriceUSD = basePriceUSD * quantity;
    const usdRate = 12700;
    
    orderItem.querySelector('.order-price div:first-child').textContent = `= ${newPrice.toLocaleString('uz-UZ')} so'm`;
    orderItem.querySelector('.order-price div:last-child').textContent = `= $${newPriceUSD.toFixed(2)}`;
}

function showOrderDetails(orderItem) {
    const quantity = orderItem.querySelector('.order-quantity').textContent;
    const price = orderItem.querySelector('.order-price').textContent;
    alert(`Buyurtma tafsilotlari:\n\nMiqdor: ${quantity}\nNarx: ${price}`);
}

// Load and save orders
function saveOrders() {
    const orders = [];
    document.querySelectorAll('.order-item').forEach(item => {
        const quantity = item.querySelector('.order-quantity').textContent;
        const price = item.querySelector('.order-price').textContent;
        orders.push({
            quantity: quantity,
            price: price,
            svg: item.querySelector('.order-svg').outerHTML
        });
    });
    localStorage.setItem('romchi_orders', JSON.stringify(orders));
}

function loadOrders() {
    const saved = localStorage.getItem('romchi_orders');
    if (saved) {
        try {
            const orders = JSON.parse(saved);
            const ordersContent = document.querySelector('.orders-content');
            if (ordersContent && orders.length > 0) {
                ordersContent.innerHTML = '';
                orders.forEach(order => {
                    const orderDiv = document.createElement('div');
                    orderDiv.className = 'order-item';
                    orderDiv.innerHTML = `
                        <div class="order-image">
                            ${order.svg}
                            <div class="order-quantity">${order.quantity}</div>
                        </div>
                        <div class="order-controls">
                            <button class="order-btn delete">🗑️</button>
                            <button class="order-btn">+</button>
                            <button class="order-btn">-</button>
                            <button class="order-btn">📋</button>
                        </div>
                        <div class="order-price">
                            ${order.price}
                        </div>
                    `;
                    ordersContent.appendChild(orderDiv);
                });
                setupOrderControls();
            }
        } catch (e) {
            console.error('Error loading orders:', e);
        }
    }
}

// Add order from drawing
function addOrderFromDrawing() {
    const totalHeight = parseFloat(document.getElementById('total-height')?.value) || 1800;
    const totalWidth = parseFloat(document.getElementById('total-width')?.value) || 2000;
    const squareMeters = (totalHeight * totalWidth) / 1000000;
    
    // Calculate price
    const pricePerM2 = 1363955; // so'm per m² (example)
    const totalPrice = squareMeters * pricePerM2;
    const totalPriceUSD = totalPrice / 12700;
    
    // Create order item
    const ordersContent = document.querySelector('.orders-content');
    if (ordersContent) {
        const orderDiv = document.createElement('div');
        orderDiv.className = 'order-item';
        orderDiv.innerHTML = `
            <div class="order-image">
                <svg viewBox="0 0 ${totalWidth} ${totalHeight}" class="order-svg">
                    <rect x="50" y="50" width="${totalWidth-100}" height="${totalHeight-100}" fill="#8B4513" stroke="#654321" stroke-width="10"/>
                    <rect x="100" y="100" width="${(totalWidth-300)/3}" height="${totalHeight-200}" fill="#87CEEB" stroke="#8B4513" stroke-width="6"/>
                    <rect x="${100+(totalWidth-300)/3+50}" y="100" width="${(totalWidth-300)/3}" height="${totalHeight-200}" fill="#87CEEB" stroke="#8B4513" stroke-width="6"/>
                    <rect x="${100+(totalWidth-300)/3*2+100}" y="100" width="${(totalWidth-300)/3}" height="${totalHeight-200}" fill="#87CEEB" stroke="#8B4513" stroke-width="6"/>
                </svg>
                <div class="order-quantity">x1</div>
            </div>
            <div class="order-controls">
                <button class="order-btn delete">🗑️</button>
                <button class="order-btn">+</button>
                <button class="order-btn">-</button>
                <button class="order-btn">📋</button>
            </div>
            <div class="order-price">
                <div>= ${Math.round(totalPrice).toLocaleString('uz-UZ')} so'm</div>
                <div>= $${totalPriceUSD.toFixed(2)}</div>
            </div>
        `;
        ordersContent.appendChild(orderDiv);
        setupOrderControls();
        saveOrders();
        showScreen('orders');
    }
}

// Initialize order controls
setupOrderControls();
loadOrders();

// Update time
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        timeElement.textContent = `${hours}:${minutes}`;
    }
}

// Update time every minute
updateTime();
setInterval(updateTime, 60000);

// Initialize - show home screen
showScreen('home');

// Add touch/click feedback
document.querySelectorAll('button, .menu-item, .brand-item, .style-item').forEach(element => {
    element.addEventListener('touchstart', function() {
        this.style.opacity = '0.7';
    });
    
    element.addEventListener('touchend', function() {
        setTimeout(() => {
            this.style.opacity = '1';
        }, 100);
    });
});

// Color button dropdown (simplified)
document.querySelector('.color-btn')?.addEventListener('click', function() {
    alert('Rang tanlash oynasi ochiladi');
});

// Action buttons
document.querySelector('.action-btn')?.addEventListener('click', function() {
    alert('Aldox funksiyasi ishga tushdi');
});

// Edit button
document.querySelector('.edit-btn')?.addEventListener('click', function() {
    alert('Tahrirlash rejimi');
});

// Tool buttons
document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const tool = this.textContent;
        console.log('Tool selected:', tool);
        // Add tool functionality here
    });
});

// Drawing dimensions calculation
function updateDrawing() {
    const totalHeight = parseFloat(document.getElementById('total-height')?.value) || 0;
    const totalWidth = parseFloat(document.getElementById('total-width')?.value) || 0;
    const topHeight = parseFloat(document.getElementById('top-height')?.value) || 0;
    const bottomHeight = parseFloat(document.getElementById('bottom-height')?.value) || 0;
    
    // Validate inputs
    if (totalHeight <= 0 || totalWidth <= 0) return;
    
    // Update SVG dimensions text
    const dimTotalHeight = document.getElementById('dim-total-height');
    const dimTotalWidth = document.getElementById('dim-total-width');
    const dimTopHeight = document.getElementById('dim-top-height');
    const dimBottomHeight = document.getElementById('dim-bottom-height');
    
    if (dimTotalHeight) dimTotalHeight.textContent = Math.round(totalHeight);
    if (dimTotalWidth) dimTotalWidth.textContent = Math.round(totalWidth);
    if (dimTopHeight) dimTopHeight.textContent = Math.round(topHeight);
    if (dimBottomHeight) dimBottomHeight.textContent = Math.round(bottomHeight);
    
    // Update SVG viewBox and elements
    const svg = document.getElementById('window-svg');
    if (svg) {
        svg.setAttribute('viewBox', `0 0 ${totalWidth} ${totalHeight}`);
        
        // Update frame
        const frame = svg.querySelector('rect:first-of-type');
        if (frame) {
            frame.setAttribute('width', totalWidth - 100);
            frame.setAttribute('height', totalHeight - 100);
        }
        
        // Update panes based on dimensions
        updateWindowPanes(svg, totalWidth, totalHeight, topHeight, bottomHeight);
    }
    
    // Calculate square meters
    const squareMeters = (totalHeight * totalWidth) / 1000000; // mm² to m²
    const perimeter = ((totalHeight + totalWidth) * 2) / 1000; // mm to m
    
    // Update result display
    const squareMetersEl = document.getElementById('square-meters');
    const perimeterEl = document.getElementById('perimeter');
    
    if (squareMetersEl) {
        squareMetersEl.textContent = squareMeters.toFixed(2) + ' m²';
    }
    if (perimeterEl) {
        perimeterEl.textContent = perimeter.toFixed(2) + ' m';
    }
    
    // Save dimensions to localStorage
    localStorage.setItem('romchi_dimensions', JSON.stringify({
        totalHeight, totalWidth, topHeight, bottomHeight
    }));
    
    // Update expenses automatically
    updateExpenses();
}

function updateWindowPanes(svg, width, height, topHeight, bottomHeight) {
    // Clear existing panes
    const existingPanes = svg.querySelectorAll('rect:not(:first-of-type), line');
    existingPanes.forEach(p => p.remove());
    
    const frameX = 50;
    const frameY = 50;
    const frameWidth = width - 100;
    const frameHeight = height - 100;
    const paneGap = 6;
    
    // Top section - 3 panes
    if (topHeight > 0) {
        const topSectionHeight = topHeight - 50;
        const paneWidth = (frameWidth - paneGap * 2) / 3;
        
        for (let i = 0; i < 3; i++) {
            const pane = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            pane.setAttribute('x', frameX + 50 + i * (paneWidth + paneGap));
            pane.setAttribute('y', frameY + 50);
            pane.setAttribute('width', paneWidth);
            pane.setAttribute('height', topSectionHeight);
            pane.setAttribute('fill', '#87CEEB');
            pane.setAttribute('stroke', '#8B4513');
            pane.setAttribute('stroke-width', '6');
            svg.appendChild(pane);
        }
    }
    
    // Bottom section - 3 panes
    if (bottomHeight > 0) {
        const bottomSectionHeight = bottomHeight - 50;
        const leftPaneWidth = (frameWidth - paneGap * 2) * 0.25;
        const middlePaneWidth = (frameWidth - paneGap * 2) * 0.5;
        const rightPaneWidth = (frameWidth - paneGap * 2) * 0.25;
        const bottomY = frameY + topHeight;
        
        // Left pane (with diagonal)
        const leftPane = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        leftPane.setAttribute('x', frameX + 50);
        leftPane.setAttribute('y', bottomY);
        leftPane.setAttribute('width', leftPaneWidth);
        leftPane.setAttribute('height', bottomSectionHeight);
        leftPane.setAttribute('fill', '#87CEEB');
        leftPane.setAttribute('stroke', '#8B4513');
        leftPane.setAttribute('stroke-width', '6');
        svg.appendChild(leftPane);
        
        // Diagonal lines for left pane
        const diag1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        diag1.setAttribute('x1', frameX + 50);
        diag1.setAttribute('y1', bottomY);
        diag1.setAttribute('x2', frameX + 50 + leftPaneWidth);
        diag1.setAttribute('y2', bottomY + bottomSectionHeight);
        diag1.setAttribute('stroke', '#000');
        diag1.setAttribute('stroke-width', '2');
        svg.appendChild(diag1);
        
        const diag2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        diag2.setAttribute('x1', frameX + 50 + leftPaneWidth);
        diag2.setAttribute('y1', bottomY);
        diag2.setAttribute('x2', frameX + 50);
        diag2.setAttribute('y2', bottomY + bottomSectionHeight);
        diag2.setAttribute('stroke', '#000');
        diag2.setAttribute('stroke-width', '2');
        svg.appendChild(diag2);
        
        // Middle pane
        const middlePane = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        middlePane.setAttribute('x', frameX + 50 + leftPaneWidth + paneGap);
        middlePane.setAttribute('y', bottomY);
        middlePane.setAttribute('width', middlePaneWidth);
        middlePane.setAttribute('height', bottomSectionHeight);
        middlePane.setAttribute('fill', '#87CEEB');
        middlePane.setAttribute('stroke', '#8B4513');
        middlePane.setAttribute('stroke-width', '6');
        svg.appendChild(middlePane);
        
        // Right pane (with diagonal)
        const rightPane = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rightPane.setAttribute('x', frameX + 50 + leftPaneWidth + middlePaneWidth + paneGap * 2);
        rightPane.setAttribute('y', bottomY);
        rightPane.setAttribute('width', rightPaneWidth);
        rightPane.setAttribute('height', bottomSectionHeight);
        rightPane.setAttribute('fill', '#87CEEB');
        rightPane.setAttribute('stroke', '#8B4513');
        rightPane.setAttribute('stroke-width', '6');
        svg.appendChild(rightPane);
        
        // Diagonal lines for right pane
        const diag3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        diag3.setAttribute('x1', frameX + 50 + leftPaneWidth + middlePaneWidth + paneGap * 2);
        diag3.setAttribute('y1', bottomY);
        diag3.setAttribute('x2', frameX + 50 + leftPaneWidth + middlePaneWidth + paneGap * 2 + rightPaneWidth);
        diag3.setAttribute('y2', bottomY + bottomSectionHeight);
        diag3.setAttribute('stroke', '#000');
        diag3.setAttribute('stroke-width', '2');
        svg.appendChild(diag3);
        
        const diag4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        diag4.setAttribute('x1', frameX + 50 + leftPaneWidth + middlePaneWidth + paneGap * 2 + rightPaneWidth);
        diag4.setAttribute('y1', bottomY);
        diag4.setAttribute('x2', frameX + 50 + leftPaneWidth + middlePaneWidth + paneGap * 2);
        diag4.setAttribute('y2', bottomY + bottomSectionHeight);
        diag4.setAttribute('stroke', '#000');
        diag4.setAttribute('stroke-width', '2');
        svg.appendChild(diag4);
    }
}

// Load saved dimensions
function loadDimensions() {
    const saved = localStorage.getItem('romchi_dimensions');
    if (saved) {
        try {
            const dims = JSON.parse(saved);
            if (document.getElementById('total-height')) {
                document.getElementById('total-height').value = dims.totalHeight || 1800;
            }
            if (document.getElementById('total-width')) {
                document.getElementById('total-width').value = dims.totalWidth || 2000;
            }
            if (document.getElementById('top-height')) {
                document.getElementById('top-height').value = dims.topHeight || 450;
            }
            if (document.getElementById('bottom-height')) {
                document.getElementById('bottom-height').value = dims.bottomHeight || 1350;
            }
            updateDrawing();
        } catch (e) {
            console.error('Error loading dimensions:', e);
        }
    }
}

// Update expenses based on dimensions
function updateExpenses() {
    // Try to get dimensions from drawing screen or expenses screen
    const totalHeight = parseFloat(document.getElementById('total-height')?.value || document.getElementById('exp-height')?.value) || 1800;
    const totalWidth = parseFloat(document.getElementById('total-width')?.value || document.getElementById('exp-width')?.value) || 2000;
    const topHeight = parseFloat(document.getElementById('top-height')?.value) || 450;
    const bottomHeight = parseFloat(document.getElementById('bottom-height')?.value) || 1350;
    
    // Calculate perimeters
    const topPerimeter = (topHeight * 2 + totalWidth * 2) / 1000; // m
    const bottomPerimeter = (bottomHeight * 2 + totalWidth * 2) / 1000; // m
    const totalPerimeter = (totalHeight * 2 + totalWidth * 2) / 1000; // m
    
    // Material prices per meter (example prices)
    const priceKosa = 28500; // so'm per meter
    const priceUrta = 32000; // so'm per meter
    const priceKanot = 32000; // so'm per meter
    const usdRate = 12700; // so'm per USD
    
    // Calculate expenses
    const kosaLength = (totalWidth / 1000) * 4; // 4 pieces
    const urtaLength = (totalHeight / 1000) * 2; // 2 pieces
    const kanotLength = (totalWidth / 1000) * 2 + (totalHeight / 1000) * 2; // perimeter
    
    const kosaPrice = kosaLength * priceKosa;
    const urtaPrice = urtaLength * priceUrta;
    const kanotPrice = kanotLength * priceKanot;
    
    const totalPrice = kosaPrice + urtaPrice + kanotPrice;
    const totalPriceUSD = totalPrice / usdRate;
    
    // Update expense items if they exist
    const expenseItems = document.querySelectorAll('.expense-item');
    if (expenseItems.length > 0) {
        // Update first item (Kosa)
        if (expenseItems[0]) {
            const measure = expenseItems[0].querySelector('.expense-measure');
            const results = expenseItems[0].querySelectorAll('.result-green');
            if (measure) measure.textContent = `${Math.round(totalWidth)} x 4`;
            if (results[0]) results[0].textContent = `= ${kosaLength.toFixed(3)} m`;
            if (results[1]) results[1].textContent = `= ${kosaPrice.toLocaleString('uz-UZ')} so'm`;
            if (results[2]) results[2].textContent = `= $ ${(kosaPrice / usdRate).toFixed(2)}`;
        }
        
        // Update second item (Urta)
        if (expenseItems[1]) {
            const measure = expenseItems[1].querySelector('.expense-measure');
            const results = expenseItems[1].querySelectorAll('.result-green');
            if (measure) measure.textContent = `${Math.round(totalHeight)} x 2`;
            if (results[0]) results[0].textContent = `= ${urtaLength.toFixed(3)} m`;
            if (results[1]) results[1].textContent = `= ${urtaPrice.toLocaleString('uz-UZ')} so'm`;
            if (results[2]) results[2].textContent = `= $ ${(urtaPrice / usdRate).toFixed(2)}`;
        }
        
        // Update third item (Kanot)
        if (expenseItems[2]) {
            const measures = expenseItems[2].querySelectorAll('.expense-measure');
            const results = expenseItems[2].querySelectorAll('.result-green');
            if (measures[0]) measures[0].textContent = `${Math.round(totalWidth)} x 2`;
            if (measures[1]) measures[1].textContent = `${Math.round(totalHeight)} x 2`;
            if (results[0]) results[0].textContent = `= ${kanotLength.toFixed(3)} m`;
            if (results[1]) results[1].textContent = `= ${kanotPrice.toLocaleString('uz-UZ')} so'm`;
            if (results[2]) results[2].textContent = `= $ ${(kanotPrice / usdRate).toFixed(2)}`;
        }
        
        // Update summary
        const summaryPrice = document.querySelector('.summary-price');
        const summaryPriceUSD = document.querySelector('.summary-price-usd');
        if (summaryPrice) summaryPrice.textContent = `${totalPrice.toLocaleString('uz-UZ')} so'm`;
        if (summaryPriceUSD) summaryPriceUSD.textContent = `$ ${totalPriceUSD.toFixed(2)}`;
    }
}

// Calculator functionality
let calcExpression = '';
let calcResult = '0';
let shouldReset = false;

function updateCalcDisplay() {
    const expressionEl = document.getElementById('calc-expression');
    const resultEl = document.getElementById('calc-result');
    
    if (expressionEl) {
        expressionEl.textContent = calcExpression || '';
    }
    if (resultEl) {
        resultEl.textContent = calcResult || '0';
    }
}

function inputNumber(num) {
    if (shouldReset) {
        calcResult = '';
        calcExpression = '';
        shouldReset = false;
    }
    
    if (calcResult === '0' || calcResult === '') {
        calcResult = num;
    } else {
        calcResult += num;
    }
    
    updateCalcDisplay();
}

function inputOperator(op) {
    if (calcResult && calcResult !== '0') {
        if (calcExpression && !calcExpression.endsWith(' ')) {
            calcExpression += ' ' + calcResult + ' ' + op;
        } else {
            calcExpression = calcResult + ' ' + op;
        }
        calcResult = '';
        updateCalcDisplay();
    }
}

function inputDecimal() {
    if (shouldReset) {
        calcResult = '0';
        calcExpression = '';
        shouldReset = false;
    }
    
    if (!calcResult.includes('.')) {
        calcResult += '.';
        updateCalcDisplay();
    }
}

function calculate() {
    if (calcExpression && calcResult) {
        try {
            let expression = calcExpression + ' ' + calcResult;
            // Replace operators with JavaScript operators
            expression = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
            
            const result = eval(expression);
            calcResult = result.toString();
            calcExpression = '';
            shouldReset = true;
            updateCalcDisplay();
        } catch (e) {
            calcResult = 'Error';
            calcExpression = '';
            updateCalcDisplay();
        }
    }
}

function clearCalc() {
    calcExpression = '';
    calcResult = '0';
    shouldReset = false;
    updateCalcDisplay();
}

function clearEntry() {
    calcResult = '0';
    updateCalcDisplay();
}

function deleteLast() {
    if (calcResult.length > 1) {
        calcResult = calcResult.slice(0, -1);
    } else {
        calcResult = '0';
    }
    updateCalcDisplay();
}

// Initialize calculator display
updateCalcDisplay();

// Add "Add to Orders" button to drawing screen
function addOrderButton() {
    const drawingScreen = document.getElementById('drawing-screen');
    if (drawingScreen) {
        const dimResult = drawingScreen.querySelector('.dim-result');
        if (dimResult && !dimResult.querySelector('.add-order-btn')) {
            const addBtn = document.createElement('button');
            addBtn.className = 'add-order-btn';
            addBtn.textContent = 'Buyurtmaga qo\'shish';
            addBtn.onclick = addOrderFromDrawing;
            addBtn.style.cssText = 'width: 100%; padding: 15px; margin-top: 15px; background-color: #4CAF50; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;';
            dimResult.appendChild(addBtn);
        }
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadDimensions();
    loadOrders();
    addOrderButton();
    
    // Update drawing when inputs change
    ['total-height', 'total-width', 'top-height', 'bottom-height'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateDrawing);
        }
    });
});
