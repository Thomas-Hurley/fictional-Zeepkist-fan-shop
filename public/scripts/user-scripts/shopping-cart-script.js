// SHOPPING CART AMOUNT AND PRICE --------------------------------------------------------------------------------------------------------

const shoppingCartAmount = document.getElementById('shoppingCartAmount');


function getShoppingCartIconAmount() {
    const toBeShownAmount = localStorage.getItem('itemInCartAmount');
    if (toBeShownAmount == null) {
        localStorage.setItem('itemInCartAmount', 0);
        shoppingCartAmount.innerText = 0;
    } else {
        shoppingCartAmount.innerText = toBeShownAmount;
    }
}

getShoppingCartIconAmount();

function createOrdersLocalStorage() {
    const ordersData = localStorage.getItem('orders');
    if (ordersData == null) {
        localStorage.setItem('orders', JSON.stringify([]));
    }
}

createOrdersLocalStorage();

function getLocaStorageData(localStorageName) {
    const data = JSON.parse(localStorage.getItem(localStorageName));
    if (data !== null) {
        return data;
    }
    return [];
}

// BACK TO SHOPPING --------------------------------------------------------------------------------------------------------

const backToShoppingButton = document.getElementById('backToShoppingButton');
backToShoppingButton.addEventListener('click', () => document.location='index.html');
const websiteLogo = document.getElementById('websiteLogo');
websiteLogo.addEventListener('click', () => document.location='index.html');

// CREATE PRODUCT(S) IN CART LIST --------------------------------------------------------------------------------------------------------

const productsinStockData = JSON.parse(localStorage.getItem(`productsInStock`));
const productsInCartData = JSON.parse(localStorage.getItem(`productsInCartList`));

const productSection = document.getElementById('productSection');

const productList = document.getElementById('productList');
const totalPriceHolder = document.getElementById('totalPriceHolder');

let totalprice = 0;

function createProductListItem(cartData) {
    productSection.innerHTML = '';
    productList.innerHTML = '';
    
    if (cartData.length !== 0) {
        for (let i = 0; i < cartData.length; i++) {
            let newProductSectionItem = document.createElement('div');
            newProductSectionItem.classList = 'card grid grid-cols-12 py-2 lg:py-5 items-center';
            newProductSectionItem.innerHTML = `
                <div class="col-span-3 lg:col-span-2">
                    <p class="productAmount text-xs lg:text-lg">Amount: <span>${cartData[i].amount}</span></p>
                    <p class="stock text-xs lg:text-lg">In Stock:<span>${cartData[i].inStock}</span></p>
                </div>
                <img class="w-10 lg:w-15 aspect-square col-span-1" src="${cartData[i].image}" alt="productimage${cartData[i].image}">
                <p class="font-bold text-xs lg:text-2xl col-span-4 lg:col-span-4 px-5 lg:px-10">${cartData[i].name}</p>
                <p class="price text-xs lg:text-lg col-span-2">€<span>${cartData[i].price.toFixed(2)}</span></p>
                <div class="flex flex-col lg:flex-row gap-1 col-span-2">
                    <div class="text-center">
                        <button data-product-id="${cartData[i].id}" id="addItemButton"
                        class="hover:cursor-pointer hover:bg-green-600 bg-green-500 rounded-sm lg:rounded-lg w-4 h-4 text-xs lg:w-9 lg:h-9 text-white lg:text-xl">+</button>
                    </div>
                    <div class="text-center">
                        <button data-product-id="${cartData[i].id}" id="removeItemButton"
                        class="hover:cursor-pointer hover:bg-red-600 bg-red-500 rounded-sm lg:rounded-lg w-4 h-4 text-xs lg:w-9 lg:h-9 text-white lg:text-xl">-</button>
                    </div>
                    <div class="text-center">
                        <button data-product-id="${cartData[i].id}" id="removeAllItemButton"
                        class="hover:cursor-pointer hover:bg-red-950 bg-red-800 rounded-sm lg:rounded-lg w-4 h-4 text-xs lg:w-9 lg:h-9 text-white lg:text-xl">x</button>
                    </div>
                </div>
            `;
            productSection.appendChild(newProductSectionItem);
    
            let newProductListItem = document.createElement('div');
            newProductListItem.classList = 'flex justify-between';
            newProductListItem.innerHTML = `
            <p>${cartData[i].amount}x ${cartData[i].name}</p>
            <p>€${Number((cartData[i].price * cartData[i].amount)).toFixed(2)}</p>
            `;
            productList.appendChild(newProductListItem);
            totalprice += Number((cartData[i].price * cartData[i].amount));
            totalPriceHolder.innerText = `€${totalprice.toFixed(2)}`;
        }
        changeItemAmountBtnsListener();
    } else {
        let errorMessage = document.createElement('p');
        errorMessage.classList = 'text-red-500 text-2xl';
        errorMessage.innerHTML = 'There are no items in your cart :(';
        productSection.appendChild(errorMessage);
        totalPriceHolder.innerText = '€0.00';
    }
}

createProductListItem(getLocaStorageData('productsInCartList'));

function changeItemInCartAmount(ev, changeValue) {   
    if((Number(ev.target.closest(".card").querySelector('.stock span').innerText) > 0 && changeValue > 0) ||
    (Number(ev.target.closest(".card").querySelector('.productAmount span').innerText) > 0 && changeValue < 0)) {
        let newItemAmount = {};
        const currentItemAmount = JSON.parse(localStorage.getItem(`productsInCartList`));
        newItemAmount = currentItemAmount;
        newItemAmount[ev.target.dataset.productId] += changeValue;
        if (newItemAmount[ev.target.dataset.productId] == 0) {
            delete newItemAmount[ev.target.dataset.productId];
        }

        const activeProduct = productsinStockData.find(products => products.id == ev.target.dataset.productId);
        activeProduct.inStock -= changeValue;
        localStorage.setItem(`productsInStock`, JSON.stringify(productsinStockData));
        
        const currentProductsInCartIconAmount = localStorage.getItem('itemInCartAmount');
        localStorage.setItem(`itemInCartAmount`, Number(currentProductsInCartIconAmount) + changeValue);

        getShoppingCartIconAmount();

        const stockProducts = getLocaStorageData('productsInStock');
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

        createProductListItem(getLocaStorageData('productsInCartList'));
    }
}

function changeItemAmountBtnsListener() {
    const addButtons = document.querySelectorAll('#addItemButton');
    const removeButtons = document.querySelectorAll('#removeItemButton');
    const removeAllButtons = document.querySelectorAll('#removeAllItemButton');
    for (let i = 0; i < addButtons.length; i++) {
        const addButton = addButtons[i];
    
        addButton.addEventListener('click', function (ev) {
            totalprice = 0;
            changeItemInCartAmount(ev, 1);
        });
    }
    
    for (let i = 0; i < removeButtons.length; i++) {
        const removeButton = removeButtons[i];
    
        removeButton.addEventListener('click', function (ev) {
            totalprice = 0;
            changeItemInCartAmount(ev, -1);
        });
    }
    
    for (let i = 0; i < removeAllButtons.length; i++) {
        const removeAllButton = removeAllButtons[i];
        
        removeAllButton.addEventListener('click', function (ev) {
            totalprice = 0;
            const allItemAmount = JSON.parse(ev.target.closest(".card").querySelector(".productAmount span").innerText);
            changeItemInCartAmount(ev, -allItemAmount);
        });
    }
}

// CONFIRM ORDER --------------------------------------------------------------------------------------------------------

const payButton = document.getElementById('payButton');

payButton.addEventListener('click', function () {
    if (getLocaStorageData('productsInCartList').length > 0) {
        let newOrder = {};
        newOrder = getLocaStorageData('productsInCartList');
        const ordersInLocalStorage = getLocaStorageData('orders');
        ordersInLocalStorage.push(newOrder);
        localStorage.setItem('orders', JSON.stringify(ordersInLocalStorage));
        localStorage.setItem(`productsInCartList`, JSON.stringify([]));
        localStorage.setItem(`itemInCartAmount`, JSON.stringify(0));
        window.alert('Payment confirmed! :D');
        createProductListItem(getLocaStorageData('productsInCartList'));
        getShoppingCartIconAmount();
    }
});