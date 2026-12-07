// GET DATA --------------------------------------------------------------------------------------------------------

fetch('../../db/products-data.json')
    .then(response => response.text())
    .then(data => verwerkData(JSON.parse(data)));

function verwerkData(data) {
    let dataStringified = JSON.stringify(data);

    const localStorageInStockData = localStorage.getItem('productsInStock');
    if (localStorageInStockData == null) {
        localStorage.setItem('productsInStock', dataStringified);
    }

    createProductItem(getLocaStorageData('productsInStock'));
    resetDataBtnsListener(JSON.stringify(data));
}

function getLocaStorageData(localStorageName) {
    const data = JSON.parse(localStorage.getItem(localStorageName));
    if (data !== null) {
        return data;
    }
    return [];
}

// CREATE PRODUCT DATA ITEM --------------------------------------------------------------------------------------------------------

const inventoryProductSection = document.getElementById('inventoryProductSection');

function createProductItem(stockData) {
    inventoryProductSection.innerHTML = '';

    for (let i = 0; i < stockData.length; i++) {
        let newProduct = document.createElement('div');
        newProduct.classList = 'card items-center grid grid-cols-12 bg-linear-to-r from-orange-300 to-pink-300 outline-2 outline-black p-3 rounded-md'
        newProduct.innerHTML = `
            <input type="text" name="name" class="itemName bg-white outline-1 outline-black p-1 rounded-md w-4/5 col-span-3 text-sm md:text-lg" value="${stockData[i].name}">
            <input type="text" name="image" class="itemImg bg-white outline-1 outline-black p-1 rounded-md w-4/5 col-span-3 text-sm md:text-lg" value="${stockData[i].image}">
            <div class="stock col-span-2 text-xs md:text-lg flex items-center gap-[10%] w-4/5 text-lg">
                <button id="addItemButton" data-product-id="${stockData[i].id}" class="bg-green-500 hover:bg-green-600 text-white rounded-md px-[10%] py-1 hover:cursor-pointer">+</button>
                <p class="stockAmount text-center"><span>${stockData[i].inStock}</span></p>
                <button id="removeItemButton" data-product-id="${stockData[i].id}" class="bg-red-500 hover:bg-red-600 text-white rounded-md px-[10%] py-1 hover:cursor-pointer">-</button>
            </div>
            <input type="text" name="price" class="itemPrice bg-white outline-1 outline-black p-1 rounded-md w-4/5 col-span-2 text-sm md:text-lg" value="${stockData[i].price.toFixed(2)}">
            <div class="col-span-2 w-4/5 text-xs md:text-lg text-center">
                <button id="saveButton" data-product-id="${stockData[i].id}" class="bg-blue-500 text-white font-bold py-1 px-2 rounded-md hover:cursor-pointer hover:bg-blue-600">Save ↩</button>
            </div>
        `;
        
        inventoryProductSection.appendChild(newProduct);
    }
    
    changeItemDataBtnsListener();
}

// CHANGE PRODUCT DATA --------------------------------------------------------------------------------------------------------

function changeItemInStockAmountDisplay(ev, changeValue) {
    const activeProductDisplay = ev.target.closest('.stock').querySelector('.stockAmount span');
    const newStockAmount = Number(activeProductDisplay.innerText) + changeValue;
    activeProductDisplay.innerText = newStockAmount;
}

function changeItemInStockDataLocalStorage(ev) {
    const stockData = getLocaStorageData('productsInStock');
    let activeProductInLocalStorage = stockData.find(({id}) => id === ev.target.dataset.productId);

    // Name
    const activeProductNameDisplay = ev.target.closest('.card').querySelector('.itemName');
    activeProductInLocalStorage.name = activeProductNameDisplay.value;
    
    // Image
    const activeProductImgDisplay = ev.target.closest('.card').querySelector('.itemImg');
    activeProductInLocalStorage.image = activeProductImgDisplay.value;

    // Amount
    const activeProductAmountDisplay = ev.target.closest('.card').querySelector('.stock').querySelector('.stockAmount span');
    activeProductInLocalStorage.inStock = Number(activeProductAmountDisplay.innerText);

    // Price
    const activeProductPriceDisplay = ev.target.closest('.card').querySelector('.itemPrice');
    activeProductInLocalStorage.price = Number(activeProductPriceDisplay.value);

    localStorage.setItem(`productsInStock`, JSON.stringify(stockData));
}

// BUTTONS LISTENER --------------------------------------------------------------------------------------------------------

function changeItemDataBtnsListener() {
    const addButtons = document.querySelectorAll('#addItemButton');
    const removeButtons = document.querySelectorAll('#removeItemButton');
    const saveButtons = document.querySelectorAll('#saveButton');
    
    for (let i = 0; i < addButtons.length; i++) {
        const addButton = addButtons[i];
        
        addButton.addEventListener('click', function (ev) {
            changeItemInStockAmountDisplay(ev, 1);
        });
    }
    
    for (let i = 0; i < removeButtons.length; i++) {
        const removeButton = removeButtons[i];
        
        removeButton.addEventListener('click', function (ev) {
            changeItemInStockAmountDisplay(ev, -1);
        });
    }
    
    
    for (let i = 0; i < saveButtons.length; i++) {
        const saveButton = saveButtons[i];
        
        saveButton.addEventListener('click', function (ev) {
            changeItemInStockDataLocalStorage(ev);
        });
    }
}

function resetDataBtnsListener(data) {
    const resetDataButton = document.getElementById('resetDataButton');
    resetDataButton.addEventListener('click', function () {
        localStorage.setItem('productsInStock', data), createProductItem(getLocaStorageData('productsInStock'));
    });
}

// BACK TO SHOPPING --------------------------------------------------------------------------------------------------------

const websiteLogo = document.getElementById('websiteLogo');
websiteLogo.addEventListener('click', () => document.location='../index.html');