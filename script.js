document.addEventListener('DOMContentLoaded', () => {
    // State management
    let items = [
        { id: Date.now(), description: 'Elegant Silk Dress', qty: 1, price: 120.00 }
    ];

    // DOM Elements - Inputs
    const custNameInput = document.getElementById('custName');
    const custEmailInput = document.getElementById('custEmail');
    const custPhoneInput = document.getElementById('custPhone');
    const custAddrInput = document.getElementById('custAddr');
    const invNoInput = document.getElementById('invNo');
    const invDateInput = document.getElementById('invDate');
    const itemsList = document.getElementById('itemsList');
    const addItemBtn = document.getElementById('addItemBtn');

    // --- Utility Functions ---
    function generateInvoiceNo() {
        const prefix = 'TRND';
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(1000 + Math.random() * 9000); // 4 digit random
        return `${prefix}-${year}${month}${day}-${random}`;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year.slice(-2)}`;
    }

    // DOM Elements - Preview
    const prevCustName = document.getElementById('prevCustName');
    const prevCustEmail = document.getElementById('prevCustEmail');
    const prevCustAddr = document.getElementById('prevCustAddr');
    const prevInvNo = document.getElementById('prevInvNo');
    const prevInvDate = document.getElementById('prevInvDate');
    const prevItemsList = document.getElementById('prevItemsList');
    const subTotalElem = document.getElementById('subTotal');
    const gstAmountElem = document.getElementById('gstAmount');
    const grandTotalElem = document.getElementById('grandTotal');

    // DOM Elements - Actions
    const printBtn = document.getElementById('printBtn');
    const whatsappBtn = document.getElementById('whatsappBtn');
    const emailBtn = document.getElementById('emailBtn');
    const nextBtn = document.getElementById('nextBtn');
    const reportBtn = document.getElementById('reportBtn');
    const reportModal = document.getElementById('reportModal');
    const closeReportBtn = document.getElementById('closeReportBtn');
    const downloadCsvBtn = document.getElementById('downloadCsvBtn');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');

    // Set Default Defaults
    const today = new Date().toISOString().split('T')[0];
    invDateInput.value = today;
    prevInvDate.textContent = formatDate(today);
    
    const newInvNo = generateInvoiceNo();
    invNoInput.value = newInvNo;
    prevInvNo.textContent = newInvNo;

    // --- Functions ---

    function updatePreview() {
        // Sync Basic Info
        prevCustName.textContent = custNameInput.value || 'Customer Name';
        prevCustEmail.textContent = custEmailInput.value || 'customer@email.com';
        prevCustAddr.textContent = custAddrInput.value || 'Customer Address';
        prevInvNo.textContent = invNoInput.value;
        prevInvDate.textContent = formatDate(invDateInput.value);

        // Render Preview Items Table
        renderPreviewItems();
        calculateTotals();
        autoSave();
    }

    function autoSave() {
        const data = {
            customer: {
                name: custNameInput.value,
                email: custEmailInput.value,
                phone: custPhoneInput.value,
                address: custAddrInput.value
            },
            invoice: {
                no: invNoInput.value,
                date: invDateInput.value
            },
            items: items
        };
        localStorage.setItem('trendify_draft', JSON.stringify(data));
    }

    function loadSavedData() {
        const saved = localStorage.getItem('trendify_draft');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                custNameInput.value = data.customer.name || '';
                custEmailInput.value = data.customer.email || '';
                custPhoneInput.value = data.customer.phone || '';
                custAddrInput.value = data.customer.address || '';
                invNoInput.value = data.invoice.no || generateInvoiceNo();
                invDateInput.value = data.invoice.date || today;
                items = data.items || [];
                if (items.length === 0) addItem(); // Ensure at least one item
            } catch (e) {
                console.error('Error loading saved draft', e);
            }
        }
    }

    function renderEditorItems() {
        itemsList.innerHTML = '';
        items.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><input type="text" value="${item.description}" data-index="${index}" data-prop="description" class="item-desc"></td>
                <td><input type="number" value="${item.qty}" data-index="${index}" data-prop="qty" class="item-qty"></td>
                <td><input type="number" value="${item.price}" data-index="${index}" data-prop="price" class="item-price"></td>
                <td><button class="btn-remove" data-index="${index}">&times;</button></td>
            `;
            itemsList.appendChild(tr);
        });

        // Add listeners to new inputs
        document.querySelectorAll('.item-desc, .item-qty, .item-price').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = e.target.dataset.index;
                const prop = e.target.dataset.prop;
                let val = e.target.value;
                if (prop !== 'description') val = parseFloat(val) || 0;
                items[idx][prop] = val;
                updatePreview();
            });
        });

        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.dataset.index;
                items.splice(idx, 1);
                renderEditorItems();
                updatePreview();
            });
        });
    }

    function renderPreviewItems() {
        prevItemsList.innerHTML = '';
        items.forEach((item, index) => {
            const total = (item.qty * item.price).toFixed(2);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${item.description}</td>
                <td>${item.qty}</td>
                <td>Rs. ${item.price.toFixed(2)}</td>
                <td>Rs. ${total}</td>
            `;
            prevItemsList.appendChild(tr);
        });
    }

    function calculateTotals() {
        const subtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
        const gst = subtotal * 0.05;
        const grandTotal = subtotal + gst;

        subTotalElem.textContent = `Rs. ${subtotal.toFixed(2)}`;
        gstAmountElem.textContent = `Rs. ${gst.toFixed(2)}`;
        grandTotalElem.textContent = `Rs. ${grandTotal.toFixed(2)}`;
    }

    function addItem() {
        items.push({ id: Date.now(), description: '', qty: 1, price: 0 });
        renderEditorItems();
        updatePreview();
    }

    function resetForm() {
        if (confirm('Start a new invoice? This will save the current invoice to the sales report.')) {
            // Auto-save current before clearing
            saveToHistory();

            // Clear Customer
            custNameInput.value = '';
            custEmailInput.value = '';
            custPhoneInput.value = '';
            custAddrInput.value = '';

            // Generate New Invoice ID
            const newNo = generateInvoiceNo();
            invNoInput.value = newNo;
            invDateInput.value = new Date().toISOString().split('T')[0];

            // Reset Items
            items = [{ id: Date.now(), description: '', qty: 1, price: 0 }];
            
            // Clear Storage (Draft only)
            localStorage.removeItem('trendify_draft');

            // Refresh UI
            renderEditorItems();
            updatePreview();
            alert('Invoice saved to report. Ready for next one!');
        }
    }

    // --- Sales Report Logic ---

    function saveToHistory() {
        const subtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
        if (subtotal === 0 && !custNameInput.value) return; 

        const gst = subtotal * 0.05;
        const total = subtotal + gst;

        const record = {
            no: invNoInput.value,
            date: invDateInput.value,
            customer: custNameInput.value || 'Anonymous',
            custEmail: custEmailInput.value,
            custPhone: custPhoneInput.value,
            custAddr: custAddrInput.value,
            items: items, // Save full items array
            subtotal: subtotal.toFixed(2),
            gst: gst.toFixed(2),
            total: total.toFixed(2),
            timestamp: Date.now()
        };

        let history = JSON.parse(localStorage.getItem('trendify_invoices') || '[]');
        const existingIndex = history.findIndex(h => h.no === record.no);
        
        if (existingIndex !== -1) {
            // Update existing record (keeping original timestamp if you prefer, 
            // but refreshing it moves it to top of report)
            history[existingIndex] = record;
        } else {
            // Add new record
            history.push(record);
        }
        
        localStorage.setItem('trendify_invoices', JSON.stringify(history));
        
        // Refresh report if modal is currently open
        if (!reportModal.classList.contains('hidden')) {
            renderReport();
        }
    }

    function renderReport() {
        const history = JSON.parse(localStorage.getItem('trendify_invoices') || '[]');
        const reportItems = document.getElementById('reportItems');
        const statInvoices = document.getElementById('statInvoices');
        const statRevenue = document.getElementById('statRevenue');
        const statGST = document.getElementById('statGST');

        reportItems.innerHTML = '';
        let totalRevenue = 0;
        let totalGST = 0;

        // Sort by timestamp descending
        history.sort((a, b) => b.timestamp - a.timestamp);

        history.forEach(invoice => {
            totalRevenue += parseFloat(invoice.total);
            totalGST += parseFloat(invoice.gst);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${invoice.no}</td>
                <td>${formatDate(invoice.date)}</td>
                <td>${invoice.customer}</td>
                <td class="text-right">Rs. ${parseFloat(invoice.total).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                <td class="text-right">
                    <button class="btn-edit" data-inv="${invoice.no}">Edit</button>
                </td>
            `;
            reportItems.appendChild(tr);
        });

        // Add event listeners to edit buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const invNo = e.target.dataset.inv;
                loadInvoice(invNo);
                reportModal.classList.add('hidden');
            });
        });

        statInvoices.textContent = history.length;
        statRevenue.textContent = `Rs. ${totalRevenue.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        statGST.textContent = `Rs. ${totalGST.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
    }

    function loadInvoice(invNo) {
        const history = JSON.parse(localStorage.getItem('trendify_invoices') || '[]');
        const invoice = history.find(h => h.no === invNo);
        
        if (invoice) {
            if (confirm(`Do you want to load Invoice ${invNo}? Any unsaved changes on the current screen will be lost.`)) {
                // Populate Inputs
                custNameInput.value = invoice.customer || '';
                custEmailInput.value = invoice.custEmail || '';
                custPhoneInput.value = invoice.custPhone || '';
                custAddrInput.value = invoice.custAddr || '';
                invNoInput.value = invoice.no;
                invDateInput.value = invoice.date;
                
                // Populate State
                items = invoice.items || [];
                
                // Refresh UI
                renderEditorItems();
                updatePreview();
                alert(`Loaded Invoice: ${invNo}. Changes will overwrite this record.`);
            }
        }
    }

    function downloadCSV() {
        const history = JSON.parse(localStorage.getItem('trendify_invoices') || '[]');
        if (history.length === 0) {
            alert('No sales data to export.');
            return;
        }

        let csvContent = "Invoice No,Date,Customer,Subtotal,GST (5%),Total Amount\n";
        
        history.forEach(inv => {
            const row = [
                inv.no,
                formatDate(inv.date),
                `"${inv.customer.replace(/"/g, '""')}"`,
                inv.subtotal,
                inv.gst,
                inv.total
            ].join(",");
            csvContent += row + "\n";
        });

        // Create a plain text blob so the browser opens it in a new tab instead of downloading
        const blob = new Blob([csvContent], { type: 'text/plain;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
    }

    // --- Event Listeners ---

    [custNameInput, custEmailInput, custAddrInput, invNoInput, invDateInput].forEach(el => {
        el.addEventListener('input', updatePreview);
    });

    addItemBtn.addEventListener('click', addItem);

    whatsappBtn.addEventListener('click', () => {
        const phone = custPhoneInput.value.replace(/\D/g, '');
        if (!phone) {
            alert('Please enter a valid phone number first!');
            return;
        }

        const name = custNameInput.value || 'Customer';
        const invNo = invNoInput.value;
        const total = grandTotalElem.textContent;

        let itemStr = '';
        items.forEach(item => {
            if (item.description) {
                itemStr += `▫️ ${item.description} (${item.qty} x ${item.price}) = ${item.qty * item.price}\n`;
            }
        });

        const message = `*TRENDIFY INVOICE* 📄\n--------------------------\nHello *${name}*! 👋\n\nYour detailed bill is ready.\n\n*Inv No:* ${invNo}\n*Date:* ${formatDate(invDateInput.value)}\n\n*Items:*\n${itemStr}--------------------------\n*Total Amount: ${total}*\n--------------------------\nThank you for shopping! ✨\nCheck your email for full PDF copies.`;
        
        const encodedMsg = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${phone}?text=${encodedMsg}`;
        
        window.open(whatsappUrl, '_blank');
    });

    printBtn.addEventListener('click', () => {
        saveToHistory();
        window.print();
    });

    nextBtn.addEventListener('click', resetForm);

    reportBtn.addEventListener('click', () => {
        renderReport();
        reportModal.classList.remove('hidden');
    });

    closeReportBtn.addEventListener('click', () => {
        reportModal.classList.add('hidden');
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === reportModal) {
            reportModal.classList.add('hidden');
        }
    });

    downloadCsvBtn.addEventListener('click', downloadCSV);

    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear ALL sales history? This cannot be undone.')) {
            localStorage.removeItem('trendify_invoices');
            renderReport();
            alert('Sales history cleared.');
        }
    });

    emailBtn.addEventListener('click', () => {
        const email = custEmailInput.value;
        if (!email) {
            alert('Please enter a customer email address first!');
            return;
        }

        const name = custNameInput.value || 'Valued Customer';
        const invNo = invNoInput.value;
        const total = grandTotalElem.textContent;

        let itemStr = '';
        items.forEach(item => {
            if (item.description) {
                itemStr += `- ${item.description}: ${item.qty} x Rs. ${item.price} = Rs. ${item.qty * item.price}\n`;
            }
        });

        const subject = `Invoice ${invNo} from Trendify`;
        const body = `Dear ${name},\n\nThank you for shopping with Trendify!\n\nHere is a summary of your bill:\n\nInvoice No: ${invNo}\nDate: ${formatDate(invDateInput.value)}\n\nItems:\n${itemStr}\n------------------\nSubtotal: ${subTotalElem.textContent}\nGST (5%): ${gstAmountElem.textContent}\nGrand Total: ${total}\n\nWe hope to see you again soon!\n\nBest Regards,\nTrendify Team`;

        const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        // window.open is more reliable for mailto links in many modern browsers
        window.open(mailtoLink, '_blank');
    });

    // Initialize
    loadSavedData();
    renderEditorItems();
    updatePreview();
});
