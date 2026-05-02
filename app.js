// Inicializa a lista de produtos buscando do localStorage ou usando um padrão inicial
let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 1, name: 'Camisa Oversized', price: 89.90, stock: 50, category: 'Roupas', description: 'Algodão 100%', image: '' },
    { id: 2, name: 'Pod System X', price: 150.00, stock: 20, category: 'Pods', description: 'Bateria 1000mAh', image: '' }
];

const productTableBody = document.getElementById('productTableBody');
const productForm = document.getElementById('productForm');
const productModal = document.getElementById('productModal');
const btnOpenModal = document.getElementById('btnOpenModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const searchInput = document.getElementById('searchProduct');
const categorySelect = document.getElementById('productCategory');
const clothingFields = document.getElementById('clothingFields');

// Lógica para esconder/mostrar campos de roupas baseado na categoria
categorySelect.onchange = () => {
    if (categorySelect.value === 'Pods') {
        clothingFields.style.display = 'none';
        document.getElementById('productColor').value = '';
        document.getElementById('productSize').value = '';
    } else {
        clothingFields.style.display = 'grid';
    }
};

// Função para renderizar a tabela
function renderTable(data = products) {
    productTableBody.innerHTML = '';
    data.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${product.image || 'https://via.placeholder.com/40'}" class="product-img"></td>
            <td>
                <div class="product-name-wrapper">
                    <span class="brand-name" style="font-weight: 600; font-size: 0.95rem;">${product.name}</span>
                    <span class="product-details product-reveal">${product.color || '-'} | ${product.size || '-'}</span>
                </div>
            </td>
            <td><span class="badge badge-${product.category.toLowerCase()}">${product.category}</span></td>
            <td>R$ ${parseFloat(product.price).toFixed(2)}</td>
            <td>${product.stock} un</td>
            <td>
                <div style="display: flex; gap: 10px;">
                    <button onclick="editProduct(${product.id})" class="btn-primary" style="padding: 5px 10px; font-size: 12px; width: auto;">Editar</button>
                    <button onclick="deleteProduct(${product.id})" class="btn-cancel" style="padding: 5px 10px; font-size: 12px; width: auto;">Excluir</button>
                </div>
            </td>
        `;
        productTableBody.appendChild(row);
    });
}

// Salvar no localStorage
function saveLocal() {
    localStorage.setItem('products', JSON.stringify(products));
}

// Abrir e fechar modal
btnOpenModal.onclick = () => {
    productForm.reset();
    document.getElementById('productId').value = '';
    document.getElementById('modalTitle').innerText = 'Adicionar Produto';
    clothingFields.style.display = 'grid'; // Reseta visibilidade ao abrir
    productModal.style.display = 'flex';
};

btnCloseModal.onclick = () => productModal.style.display = 'none';

// Lógica de Cadastro de Produto
productForm.onsubmit = (e) => {
    e.preventDefault();

    const id = document.getElementById('productId').value;
    const fileInput = document.getElementById('productImage');
    const file = fileInput.files[0];

    const productData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        color: document.getElementById('productColor').value,
        size: document.getElementById('productSize').value,
        price: document.getElementById('productPrice').value,
        stock: document.getElementById('productStock').value,
        description: document.getElementById('productDesc').value,
    };

    // Se houver imagem, converte para Base64 para salvar localmente
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            saveProduct(id, { ...productData, image: event.target.result });
        };
        reader.readAsDataURL(file);
    } else {
        const existingProduct = products.find(p => p.id == id);
        saveProduct(id, { ...productData, image: existingProduct ? existingProduct.image : '' });
    }
};

function saveProduct(id, data) {
    if (id) {
        // Modo Edição
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { ...products[index], ...data };
        }
    } else {
        // Modo Novo Produto
        products.push({ id: Date.now(), ...data });
    }
    saveLocal();
    renderTable();
    productModal.style.display = 'none';
    productForm.reset();
}

// Excluir Produto
window.deleteProduct = (id) => {
    if (confirm('Deseja excluir este produto?')) {
        products = products.filter(p => p.id !== id);
        saveLocal();
        renderTable();
    }
};

// Editar Produto
window.editProduct = (id) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById('modalTitle').innerText = 'Editar Produto';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productColor').value = product.color || '';
    document.getElementById('productSize').value = product.size || '';
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productDesc').value = product.description || '';
    
    categorySelect.onchange(); // Atualiza a visibilidade dos campos de Cor/Tamanho
    productModal.style.display = 'flex';
};

// Busca dinâmica
searchInput.oninput = (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(term) || 
        p.category.toLowerCase().includes(term)
    );
    renderTable(filtered);
};

// Inicializa a tabela ao carregar
renderTable();