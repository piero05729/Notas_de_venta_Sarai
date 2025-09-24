// Variables globales
let products = [];
let receiptNumber = 1;
let logoImage = null;

// Moneda: Soles Peruanos
const CURRENCY = 'S/.';
function money(n) { return `${CURRENCY} ${Number(n || 0).toFixed(2)}`; }

// Elementos del DOM
const elements = {
    currentDate: document.getElementById('currentDate'),
    receiptNumber: document.getElementById('receiptNumber'),
    customerName: document.getElementById('customerName'),
    customerPhone: document.getElementById('customerPhone'),
    productName: document.getElementById('productName'),
    productType: document.getElementById('productType'),
    productQuantity: document.getElementById('productQuantity'),
    productPrice: document.getElementById('productPrice'),
    addProduct: document.getElementById('addProduct'),
    productsTableBody: document.getElementById('productsTableBody'),
    subtotalAmount: document.getElementById('subtotalAmount'),
    discountPercent: document.getElementById('discountPercent'),
    discountAmount: document.getElementById('discountAmount'),
    ivaPercent: document.getElementById('ivaPercent'),
    ivaAmount: document.getElementById('ivaAmount'),
    total: document.getElementById('total'),
    printReceipt: document.getElementById('printReceipt'),
    downloadReceipt: document.getElementById('downloadReceipt'),
    newReceipt: document.getElementById('newReceipt'),
    saveReceipt: document.getElementById('saveReceipt'),
    logoUpload: document.getElementById('logoUpload'),
    logoPreview: document.getElementById('logoPreview'),
    brandLogoBox: document.getElementById('brandLogoBox')
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Establecer fecha actual
    const now = new Date();
    const dateString = now.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    elements.currentDate.textContent = dateString;
    
    // Establecer número de boleta
    elements.receiptNumber.textContent = receiptNumber.toString().padStart(6, '0');
    
    // Cargar datos guardados si existen
    loadSavedData();

    // Asegurar que los totales se muestren al inicio
    updateTotals();
}

function setupEventListeners() {
    // Agregar producto
    elements.addProduct.addEventListener('click', addProduct);
    
    // Permitir agregar producto con Enter
    elements.productName.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addProduct();
    });
    elements.productQuantity.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addProduct();
    });
    elements.productPrice.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addProduct();
    });
    
    // Cambiar placeholder según tipo de producto
    elements.productType.addEventListener('change', updateQuantityPlaceholder);
    
    // Botones de acción
    elements.printReceipt.addEventListener('click', printReceipt);
    elements.downloadReceipt.addEventListener('click', downloadReceipt);
    elements.newReceipt.addEventListener('click', newReceipt);
    elements.saveReceipt.addEventListener('click', saveReceipt);
    
    // Cargar logo
    elements.logoUpload.addEventListener('change', handleLogoUpload);

    // Cambios en DTO e IVA
    if (elements.discountPercent) {
        elements.discountPercent.addEventListener('input', updateTotals);
    }
    if (elements.ivaPercent) {
        elements.ivaPercent.addEventListener('input', updateTotals);
    }
}

function updateQuantityPlaceholder() {
    const type = elements.productType.value;
    if (type === 'weight') {
        elements.productQuantity.placeholder = 'Peso (kg)';
    } else {
        elements.productQuantity.placeholder = 'Cantidad';
    }
}

function addProduct() {
    const name = elements.productName.value.trim();
    const type = elements.productType.value;
    const quantity = parseFloat(elements.productQuantity.value);
    const price = parseFloat(elements.productPrice.value);
    
    // Validaciones
    if (!name) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Por favor ingrese el nombre del producto',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        elements.productName.focus();
        return;
    }
    
    if (!quantity || quantity <= 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Por favor ingrese una cantidad válida',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        elements.productQuantity.focus();
        return;
    }
    
    if (!price || price <= 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Por favor ingrese un precio válido',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        elements.productPrice.focus();
        return;
    }
    
    // Crear producto
    const product = {
        id: Date.now(),
        name: name,
        type: type,
        quantity: quantity,
        price: price,
        subtotal: quantity * price
    };
    
    // Agregar a la lista
    products.push(product);
    
    // Actualizar tabla y totales
    updateProductsTable();
    updateTotals();
    
    // Limpiar formulario
    clearProductForm();
    
    // Guardar automáticamente
    saveToLocalStorage();
    
    // Mostrar confirmación de producto agregado
    Swal.fire({
        icon: 'success',
        title: '¡Producto agregado!',
        text: `${name} se ha agregado correctamente`,
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}

function clearProductForm() {
    elements.productName.value = '';
    elements.productQuantity.value = '';
    elements.productPrice.value = '';
    elements.productName.focus();
}

function updateProductsTable() {
    elements.productsTableBody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.quantity} ${product.type === 'unit' ? '' : 'kg'}</td>
            <td>${product.name}</td>
            <td>${money(product.price)}</td>
            <td>${money(product.subtotal)}</td>
            <td><button class="remove-btn" onclick="removeProduct(${product.id})">Eliminar</button></td>
        `;
        elements.productsTableBody.appendChild(row);
    });
}

function removeProduct(id) {
    Swal.fire({
        title: '¿Eliminar producto?',
        text: '¿Está seguro de que desea eliminar este producto?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#ff6b6b',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            products = products.filter(product => product.id !== id);
            updateProductsTable();
            updateTotals();
            saveToLocalStorage();
            
            Swal.fire({
                icon: 'success',
                title: '¡Eliminado!',
                text: 'El producto ha sido eliminado',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });
        }
    });
}

function updateTotals() {
    const subtotal = products.reduce((sum, product) => sum + product.subtotal, 0);
    const dtoPct = parseFloat(elements.discountPercent?.value || '0');
    const ivaPct = parseFloat(elements.ivaPercent?.value || '18');
    const discount = subtotal * (isNaN(dtoPct) ? 0 : dtoPct / 100);
    const base = subtotal - discount;
    const iva = base * (isNaN(ivaPct) ? 0 : ivaPct / 100);
    const total = base + iva;

    if (elements.subtotalAmount) elements.subtotalAmount.textContent = money(subtotal);
    if (elements.discountAmount) elements.discountAmount.textContent = money(discount);
    if (elements.ivaAmount) elements.ivaAmount.textContent = money(iva);
    if (elements.total) elements.total.textContent = money(total);
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            logoImage = e.target.result;
            elements.logoPreview.innerHTML = `<img src="${logoImage}" alt="Logo" style="max-width: 100px; max-height: 100px; border-radius: 50%;">`;
            
            // Actualizar logo en el header
            updateHeaderLogo();
            
            Swal.fire({
                icon: 'success',
                title: '¡Logo cargado!',
                text: 'El logo se ha cargado correctamente',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });
        };
        reader.readAsDataURL(file);
    }
}

function updateHeaderLogo() {
    if (elements.brandLogoBox) {
        if (logoImage) {
            elements.brandLogoBox.innerHTML = `<img src="${logoImage}" alt="Logo" />`;
        } else {
            elements.brandLogoBox.innerHTML = '';
        }
    }
}

function printReceipt() {
    if (products.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'No hay productos para imprimir',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        return;
    }
    
    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');
    const printContent = generatePrintContent();
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Esperar a que se cargue el contenido y luego imprimir
    printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
    };
}

function generatePrintContent() {
    const customerName = elements.customerName.value || 'Cliente General';
    const customerPhone = elements.customerPhone.value || '';
    const date = elements.currentDate.textContent;
    const receiptNum = elements.receiptNumber.textContent;
    
    const subtotal = products.reduce((sum, product) => sum + product.subtotal, 0);
    const dtoPct = 0; // DTO eliminado
    const ivaPct = 0; // IGV eliminado
    const discount = 0;
    const base = subtotal;
    const tax = 0;
    const total = base;
    
    let productsHTML = '';
    products.forEach(product => {
        productsHTML += `
            <tr>
                <td>${product.quantity} ${product.type === 'unit' ? '' : 'kg'}</td>
                <td>${product.name}</td>
                <td>${money(product.price)}</td>
                <td>${money(product.subtotal)}</td>
            </tr>
        `;
    });
    
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Boleta de Venta - ${receiptNum}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                .header { margin-bottom: 30px; }
                .header-content { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
                .logo-section { display: flex; align-items: center; gap: 15px; }
                .business-name h2 { margin: 0; font-size: 1.8em; color: #ff6b6b; }
                .business-name p { margin: 2px 0; font-size: 0.9em; color: #666; }
                .header-title { text-align: center; flex: 1; }
                .header h1 { color: #2c3e50; margin-bottom: 10px; font-size: 2em; }
                .business-info { background: #f0f5ff; padding: 15px; border-radius: 8px; margin-bottom: 20px; display: flex; justify-content: center; gap: 20px; }
                .business-info p { margin: 0; background: rgba(44, 62, 80, 0.05); padding: 8px 15px; border-radius: 4px; }
                .customer-info { margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th { background: #e6eef8; color: #2c3e50; padding: 10px; text-align: left; }
                td { padding: 10px; border-bottom: 1px solid #ddd; }
                .totals { background: #f8f9fa; padding: 15px; border-radius: 8px; }
                .total-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
                .total-final { font-weight: bold; font-size: 1.2em; color: #2c3e50; border-top: 2px solid #3498db; padding-top: 10px; }
                .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="header-content">
                    <div class="logo-section">
                        <div class="logo">
                            ${logoImage ? `<img src="${logoImage}" alt="Logo D' Sari" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover;">` : `
                            <div style="width: 60px; height: 60px; background: #ffb3d9; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">D' Sari</div>
                            `}
                        </div>
                        <div class="business-name">
                            <h2>D' Sari</h2>
                            <p>Repostería - Hecho con amor</p>
                            <p>Tel: 983042028</p>
                        </div>
                    </div>
                    <div class="header-title">
                        <h1>BOLETA DE VENTA</h1>
                    </div>
                </div>
                <div class="business-info">
                    <p><strong>Fecha:</strong> ${date}</p>
                    <p><strong>Boleta #:</strong> ${receiptNum}</p>
                </div>
            </div>
            
            <div class="customer-info">
                <p><strong>Cliente:</strong> ${customerName}</p>
                ${customerPhone ? `<p><strong>Teléfono:</strong> ${customerPhone}</p>` : ''}
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>CANT.</th>
                        <th>DESCRIPCIÓN</th>
                        <th>VR. UNITARIO</th>
                        <th>IMPORTE</th>
                    </tr>
                </thead>
                <tbody>
                    ${productsHTML}
                </tbody>
            </table>
            
            <div class="totals">
                <div class="total-row"><span>SUBTOTAL</span><span>${money(subtotal)}</span></div>
                <div class="total-row total-final"><span>TOTAL</span><span>${money(total)}</span></div>
            </div>
            
            <div class="footer">
                <p>¡Gracias por su compra!</p>
                <p>Boleta generada el ${new Date().toLocaleString('es-ES')}</p>
                ${logoImage ? `<div style="text-align: center; margin-top: 20px;"><img src="${logoImage}" alt="Logo D' Sari" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; opacity: 0.3;"></div>` : ''}
            </div>
        </body>
        </html>
    `;
}

function newReceipt() {
    if (products.length > 0) {
        Swal.fire({
            title: '¿Nueva boleta?',
            text: '¿Está seguro de que desea crear una nueva boleta? Se perderán los datos actuales.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#6c5ce7',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, nueva boleta',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                createNewReceipt();
            }
        });
    } else {
        createNewReceipt();
    }
}

function createNewReceipt() {
    // Limpiar todo
    products = [];
    elements.customerName.value = '';
    elements.customerPhone.value = '';
    elements.productName.value = '';
    elements.productQuantity.value = '';
    elements.productPrice.value = '';
    
    // Incrementar número de boleta
    receiptNumber++;
    elements.receiptNumber.textContent = receiptNumber.toString().padStart(6, '0');
    
    // Actualizar fecha
    const now = new Date();
    const dateString = now.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    elements.currentDate.textContent = dateString;
    
    // Actualizar interfaz
    updateProductsTable();
    updateTotals();
    
    // Limpiar almacenamiento local
    localStorage.removeItem('boletaData');
    
    elements.productName.focus();
    
    // Mostrar confirmación
    Swal.fire({
        icon: 'success',
        title: '¡Nueva boleta creada!',
        text: `Boleta #${receiptNumber.toString().padStart(6, '0')} lista para usar`,
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}

function saveReceipt() {
    if (products.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'No hay productos para guardar',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        return;
    }
    
    // Calcular totales consistentes con la UI
    const subtotal = products.reduce((sum, product) => sum + product.subtotal, 0);
    const dtoPct = 0; // DTO eliminado
    const ivaPct = 0; // IGV eliminado
    const discount = 0;
    const base = subtotal;
    const iva = 0;
    const totalCalc = base;

    const receiptData = {
        receiptNumber: receiptNumber,
        date: elements.currentDate.textContent,
        customerName: elements.customerName.value,
        customerPhone: elements.customerPhone.value,
        products: products,
        subtotal: subtotal,
        discountPercent: dtoPct,
        discountAmount: discount,
        ivaPercent: ivaPct,
        ivaAmount: iva,
        total: totalCalc,
        logo: logoImage
    };
    
    // Guardar en localStorage
    const savedReceipts = JSON.parse(localStorage.getItem('savedReceipts') || '[]');
    savedReceipts.push(receiptData);
    localStorage.setItem('savedReceipts', JSON.stringify(savedReceipts));
    
    Swal.fire({
        icon: 'success',
        title: '¡Boleta guardada!',
        text: 'La boleta se ha guardado exitosamente',
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}

function saveToLocalStorage() {
    const data = {
        receiptNumber: receiptNumber,
        currentProducts: products,
        customerName: elements.customerName.value,
        customerPhone: elements.customerPhone.value,
        logo: logoImage
    };
    localStorage.setItem('boletaData', JSON.stringify(data));
}

function loadSavedData() {
    const savedData = localStorage.getItem('boletaData');
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            receiptNumber = data.receiptNumber || 1;
            products = data.currentProducts || [];
            elements.customerName.value = data.customerName || '';
            elements.customerPhone.value = data.customerPhone || '';
            
            if (data.logo) {
                logoImage = data.logo;
                elements.logoPreview.innerHTML = `<img src="${logoImage}" alt="Logo" style="max-width: 100px; max-height: 100px; border-radius: 50%;">`;
                updateHeaderLogo();
            }
            
            elements.receiptNumber.textContent = receiptNumber.toString().padStart(6, '0');
            updateProductsTable();
            updateTotals();
        } catch (e) {
            console.error('Error al cargar datos guardados:', e);
        }
    }
}

// Función para descargar boleta en PDF
function downloadReceipt() {
    if (products.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'No hay productos para descargar',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        return;
    }
    
    // Mostrar notificación de procesamiento
    Swal.fire({
        title: 'Generando PDF...',
        text: 'Por favor espere un momento',
        icon: 'info',
        allowOutsideClick: false,
        showConfirmButton: false,
        timer: 2000
    });
    
    // Crear nuevo documento PDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    
    // Paleta de colores alineada con la UI (colores claros)
    const uiHeaderBg = [242, 246, 251];      // #f2f6fb
    const uiPanelBg = [238, 245, 255];       // #eef5ff
    const uiTableHeadBg = [230, 238, 248];   // #e6eef8
    const uiBorder = [219, 232, 251];        // #dbe8fb
    const uiAccent = [52, 152, 219];         // #3498db
    const uiTextDark = [44, 62, 80];         // #2c3e50
    const uiText = [51, 51, 51];             // #333
    
    // Obtener datos
    const customerName = elements.customerName.value || 'Cliente General';
    const customerPhone = elements.customerPhone.value || '';
    const date = elements.currentDate.textContent;
    const receiptNum = elements.receiptNumber.textContent;
    
    const subtotal = products.reduce((sum, product) => sum + product.subtotal, 0);
    const dtoPct = 0; // DTO eliminado
    const ivaPct = 0; // IGV eliminado
    const discount = 0;
    const base = subtotal;
    const total = base;
    
    let yPosition = 20;
    
    // Header con fondo CLARO (igual a la boleta en pantalla)
    doc.setFillColor(...uiHeaderBg);
    doc.rect(0, 0, 210, 40, 'F');
    
    // Logo cargado (si existe)
    if (logoImage) {
        try {
            // Convertir base64 a imagen
            const img = new Image();
            img.src = logoImage;
            
            // Agregar imagen del logo
            doc.addImage(logoImage, 'JPEG', 20, 15, 20, 20);
            
            // Información del negocio al lado del logo (texto oscuro)
            doc.setTextColor(...uiTextDark);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('D\' Sari', 45, 22);
            doc.setFontSize(8);
            doc.text('Repostería - Hecho con amor', 45, 28);
            doc.text('Tel: 983042028', 45, 32);
        } catch (e) {
            // Si hay error con la imagen, usar texto
            doc.setTextColor(...uiTextDark);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('D\' Sari', 20, 22);
            doc.setFontSize(8);
            doc.text('Repostería - Hecho con amor', 20, 28);
            doc.text('Tel: 983042028', 20, 32);
        }
    } else {
        // Sin logo, solo texto
        doc.setTextColor(...uiTextDark);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('D\' Sari', 20, 22);
        doc.setFontSize(8);
        doc.text('Repostería - Hecho con amor', 20, 28);
        doc.text('Tel: 983042028', 20, 32);
    }
    
    // Título principal
    doc.setTextColor(...uiTextDark);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('BOLETA DE VENTA', 105, 25, { align: 'center' });
    
    // Información de la boleta
    doc.setFontSize(9);
    doc.setTextColor(...uiTextDark);
    doc.text(`Fecha: ${date}`, 150, 18);
    doc.text(`Boleta #: ${receiptNum}`, 150, 26);
    
    yPosition = 58;
    
    // Datos del cliente
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL CLIENTE', 20, yPosition);
    
    yPosition += 8;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Cliente: ${customerName}`, 20, yPosition);
    if (customerPhone) {
        yPosition += 6;
        doc.text(`Teléfono: ${customerPhone}`, 20, yPosition);
    }
    
    yPosition += 12;
    
    // Tabla de productos
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('PRODUCTOS', 20, yPosition);
    
    yPosition += 8;
    
    // Encabezados de la tabla (fondo claro)
    doc.setFillColor(...uiTableHeadBg);
    doc.rect(20, yPosition - 6, 170, 10, 'F');
    
    doc.setFontSize(9);
    doc.setTextColor(...uiTextDark);
    doc.text('Cant.', 22, yPosition);
    doc.text('Descripción', 60, yPosition);
    doc.text('Vr. Unitario', 130, yPosition);
    doc.text('Importe', 170, yPosition);
    
    yPosition += 6;
    
    // Línea separadora
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPosition, 190, yPosition);
    yPosition += 3;
    
    // Productos
    doc.setFontSize(9);
    doc.setTextColor(...uiText);
    products.forEach(product => {
        if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }
        
        doc.text(`${product.quantity}${product.type === 'unit' ? '' : ' kg'}`, 22, yPosition);
        doc.text(product.name.substring(0, 40), 60, yPosition);
        doc.text(money(product.price), 130, yPosition);
        doc.text(money(product.subtotal), 170, yPosition);
        
        yPosition += 6;
    });
    
    yPosition += 12;
    
    // Totales (panel claro con borde y línea de acento)
    doc.setFillColor(...uiPanelBg);
    doc.setDrawColor(...uiBorder);
    doc.rect(20, yPosition - 6, 170, 30, 'FD');
    
    doc.setTextColor(...uiTextDark);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    
    doc.text('RESUMEN DE PAGO', 22, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`SUBTOTAL:`, 22, yPosition); doc.text(money(subtotal), 180, yPosition, { align: 'right' });
    yPosition += 7;
    doc.setDrawColor(...uiAccent);
    doc.line(24, yPosition, 186, yPosition);
    yPosition += 6;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.setTextColor(...uiTextDark);
    doc.text('TOTAL:', 22, yPosition);
    doc.text(money(total), 180, yPosition, { align: 'right' });
    
    // Logo de fondo sutil (solo si hay logo cargado)
    if (logoImage) {
        try {
            doc.addImage(logoImage, 'JPEG', 150, 180, 30, 30, '', 'FAINT');
        } catch (e) {
            // Si hay error, no mostrar nada
        }
    }
    
    // Pie de página
    yPosition = 280;
    doc.setTextColor(44, 62, 80);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('¡Gracias por su compra!', 105, yPosition, { align: 'center' });
    yPosition += 5;
    doc.text(`Boleta generada el ${new Date().toLocaleString('es-ES')}`, 105, yPosition, { align: 'center' });
    yPosition += 8;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('D\' Sari - Repostería - Hecho con amor', 105, yPosition, { align: 'center' });
    doc.text('Tel: 983042028', 105, yPosition + 4, { align: 'center' });
    
    // Descargar el PDF
    const fileName = `boleta_sarai_${receiptNum}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    // Mostrar mensaje de éxito
    Swal.fire({
        icon: 'success',
        title: '¡PDF descargado!',
        text: 'El archivo PDF se ha descargado exitosamente',
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}


// Función para exportar datos (opcional)
function exportData() {
    const savedReceipts = JSON.parse(localStorage.getItem('savedReceipts') || '[]');
    if (savedReceipts.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'No hay boletas guardadas para exportar',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#ff6b6b'
        });
        return;
    }
    
    const dataStr = JSON.stringify(savedReceipts, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `boletas_sarai_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
}
