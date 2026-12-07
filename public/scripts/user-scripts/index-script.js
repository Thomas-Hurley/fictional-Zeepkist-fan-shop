const selectedCatagory = document.getElementById('selectedCatagory');
const productSection = document.getElementById('productSection');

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

    const localStorageInCartData = localStorage.getItem('productsInCartList');
    if (localStorageInCartData == null) {
        localStorage.setItem('productsInCartList', JSON.stringify([]));
    }

    const ordersData = localStorage.getItem('orders');
    if (ordersData == null) {
        localStorage.setItem('orders', JSON.stringify([]));
    }
    
    createProductCard(getLocaStorageData('productsInStock'), getLocaStorageData('productsInCartList'));
}

function getLocaStorageData(localStorageName) {
    const data = JSON.parse(localStorage.getItem(localStorageName));
    if (data !== null) {
        return data;
    }
    return [];
}

// CREATE PRODUCT CARDS --------------------------------------------------------------------------------------------------------

function createProductCard(stockData, cartData) {
    productSection.innerHTML = '';
    for (let i = 0; i < stockData.length; i++) {
        let amount = 0;

        if (cartData.find(({id}) => id === stockData[i].id) !== undefined){
            amount = cartData.find(({id}) => id === stockData[i].id).amount;
        }
        
        let newProduct = document.createElement('div');
        newProduct.classList = 'card col-span-4 lg:col-span-1 p-5 bg-white rounded-lg shadow-lg shadow-gray-500 font-mono';
        newProduct.innerHTML = `
            <p class="productAmount">In Cart:<span>${amount}</span></p>
            <p class="stock">In Stock:<span>${stockData[i].inStock}</span></p>
            <div class="flex flex-col items-center gap-1">
                <img class="w-50 aspect-square my-5" src="${stockData[i].image}" alt="productimage${stockData[i].id}">
                <p class="text-md lg:text-lg">${stockData[i].name}</p>
                <p class="price text-lg font-black" id="currentProductAmount${i}">€<span>${stockData[i].price.toFixed(2)}</span></p>
                <div class="flex flex-col lg:flex-row gap-1">
                    <button data-product-id="${stockData[i].id}" id="addItemButton" class="hover:cursor-pointer border-solid border-1 p-1 text-sm rounded-md hover:bg-green-200">Add to cart</button>
                    <button data-product-id="${stockData[i].id}" id="removeItemButton" class="hover:cursor-pointer border-solid border-1 p-1 text-sm rounded-md hover:bg-red-200">Remove from cart</button>
                </div>
            </div>
        `;
        productSection.appendChild(newProduct);
    }
    changeProductBtnsListener();
}

// FILTER PRODUCT CARDS --------------------------------------------------------------------------------------------------------

function filterProductCards(productType) {
    const productsForFilter = getLocaStorageData('productsInStock');
    const backupData = JSON.stringify(productsForFilter);
    let toBeSentData = [];
    for (let i = 0; i < productsForFilter.length; i++) {
        if (productsForFilter[i].catagory == productType || productType == 'all') {
            toBeSentData.push(productsForFilter[i]);
            localStorage.setItem(`productsInStock`, JSON.stringify(toBeSentData));
            createProductCard(getLocaStorageData('productsInStock'), getLocaStorageData('productsInCartList'));
            localStorage.setItem(`productsInStock`, backupData);
        }
    }
}

const filterall = document.getElementById('filter-all');
const filterlg = document.getElementById('filter-beanies');
const filtermd = document.getElementById('filter-helmets');
const filtersm = document.getElementById('filter-tophats');

filterall.addEventListener('click', () => filterProductCards('all'));
filterlg.addEventListener('click', () => filterProductCards('beanies'));
filtermd.addEventListener('click', () => filterProductCards('racing helmets'));
filtersm.addEventListener('click', () => filterProductCards('top hats'));

// CHANGE PRODUCT AMOUNT --------------------------------------------------------------------------------------------------------

const shoppingCartAmount = document.getElementById('shoppingCartAmount');

function changeProductAmount(ev, changeValue) {
    if ((Number(ev.target.closest(".card").querySelector('.stock span').innerText) > 0 && changeValue > 0) ||
    (Number(ev.target.closest(".card").querySelector('.productAmount span').innerText) > 0 && changeValue < 0)) {
        // Change the total amount of products in the cart
    
        const totalInCartAmount = localStorage.getItem('itemInCartAmount');
        if (totalInCartAmount == null) {
            localStorage.setItem(`itemInCartAmount`, changeValue);
        } else {
            const totalInCartAmountParsed = JSON.parse(totalInCartAmount);
            const totalInCartAmountStringified = JSON.stringify(totalInCartAmountParsed + changeValue);
            localStorage.setItem(`itemInCartAmount`, totalInCartAmountStringified);
        }
    
        // Change the amount of a certain product in stock on the page
    
        const stockProducts = getLocaStorageData('productsInStock');
        
        let stock = ev.target.closest(".card").querySelector(".stock span").innerText;
        stock -= changeValue;
        ev.target.closest(".card").querySelector(".stock span").innerText = stock;
        
        for (let i = 0; i < stockProducts.length; i++) {
            
            // Change the amount of a certain product in stock in the localstorage
            
            const selectedStockProduct = stockProducts[i].id;
            if (selectedStockProduct == ev.target.dataset.productId) {
                const productNewStockAmount = stock;
                stockProducts[i].inStock = productNewStockAmount;
                
                let productNewStockAmountStringified = JSON.stringify(stockProducts);
                
                localStorage.setItem('productsInStock', productNewStockAmountStringified);
            }
        }
        
        const cartProducts = getLocaStorageData('productsInCartList');
    
        const chosenProductInStock = stockProducts.find(({id}) => id === ev.target.dataset.productId);
        const chosenProductInCart = cartProducts.find(({id}) => id === ev.target.dataset.productId);
    
        if (chosenProductInCart === undefined) {
            let chosenProductNewData = {};
            chosenProductNewData = chosenProductInStock;
            chosenProductNewData.amount = changeValue;
        
            cartProducts.push(chosenProductNewData);
        } else {
            for (let i = 0; i < cartProducts.length; i++) {
                if (cartProducts[i] == chosenProductInCart) {
                    cartProducts[i] = chosenProductInCart;
                    cartProducts[i].amount += changeValue;
                    cartProducts[i].inStock -= changeValue;
                }
                if (cartProducts[i].amount == 0) {
                    cartProducts.splice(i, 1);
                }
            }
        }
        localStorage.setItem(`productsInCartList`, JSON.stringify(cartProducts));
        
        shoppingCartIconAmount();
    }
}

function changeProductBtnsListener() {
    const addButtons = document.querySelectorAll('#addItemButton');
    const removeButtons = document.querySelectorAll('#removeItemButton');

    for (let i = 0; i < addButtons.length; i++) {
        const addButton = addButtons[i];

        addButton.addEventListener('click', function (ev) {
            changeProductAmount(ev, 1);
            createProductCard(getLocaStorageData('productsInStock'), getLocaStorageData('productsInCartList'));
        });

    }

    for (let i = 0; i < removeButtons.length; i++) {
        const removeButton = removeButtons[i];

        removeButton.addEventListener('click', function (ev) {
            changeProductAmount(ev, -1);
            createProductCard(getLocaStorageData('productsInStock'), getLocaStorageData('productsInCartList'));
        });
    }
}

function shoppingCartIconAmount() {
    toBeShownAmount = localStorage.getItem('itemInCartAmount')
    if (toBeShownAmount == null) {
        localStorage.setItem('itemInCartAmount', 0);
        shoppingCartAmount.innerText = 0;
    } else {
        shoppingCartAmount.innerText = toBeShownAmount;
    }

}

shoppingCartIconAmount();

// VIEW SHOPPING CART --------------------------------------------------------------------------------------------------------

const shoppingCartButton = document.getElementById('shoppingCartButton');
shoppingCartButton.addEventListener('click', () => document.location='shopping-cart.html');