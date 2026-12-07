// GET DATA --------------------------------------------------------------------------------------------------------

function getLocaStorageData(localStorageName) {
    const data = JSON.parse(localStorage.getItem(localStorageName));
    if (data !== null) {
        return data;
    }
    return [];
}

// CREATE PRODUCT DATA ITEM --------------------------------------------------------------------------------------------------------

const ordersProductSection = document.getElementById('ordersProductSection');

function createOrder(ordersData) {
    ordersProductSection.innerHTML = '';

    if (ordersData.length !== 0) {   
        for (let i = 0; i < ordersData.length; i++) {
            let totalprice = 0;
            
            for (let j = 0; j < ordersData[i].length; j++) {
                totalprice += ordersData[i][j].price;
            }
    
            let newOrder = document.createElement('div');
            newOrder.classList = 'card items-center grid grid-cols-12 bg-linear-to-r from-orange-300 to-pink-300 outline-2 outline-black p-3 rounded-md'
            newOrder.innerHTML = `
                <p class="text-center col-span-4 text-lg">${ordersData[i].length} Items</p>
                <p class="text-center col-span-4 text-lg">Not sent</p>
                <p class="text-center col-span-4 text-lg">€${totalprice.toFixed(2)}</p>
            `;
            
            totalprice = 0;
    
            ordersProductSection.appendChild(newOrder);
        }
    } else {
        let noOrdersMessage = document.createElement('p');
        noOrdersMessage.classList = 'text-xl text-red-500 text-center';
        noOrdersMessage.innerText = 'There are currently no orders :(';
        ordersProductSection.appendChild(noOrdersMessage);
    }
}

createOrder(getLocaStorageData('orders'));

// BACK TO SHOPPING --------------------------------------------------------------------------------------------------------

const websiteLogo = document.getElementById('websiteLogo');
websiteLogo.addEventListener('click', () => document.location='../index.html');