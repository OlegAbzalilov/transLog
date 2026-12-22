'use strict';

document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       1. Мобильное бургер-меню
       ========================================================================== */
    const burgerBtn = document.querySelector('.burger');
    const headerNav = document.querySelector('.header__nav');
    const navLinks = document.querySelectorAll('.nav__link');

    if (burgerBtn && headerNav) {
        const toggleMenu = (forceClose = false) => {
            const isOpen = forceClose ? false : !headerNav.classList.contains('is-open');
            headerNav.classList.toggle('is-open', isOpen);
            burgerBtn.classList.toggle('is-active', isOpen);
            burgerBtn.setAttribute('aria-expanded', String(isOpen));
        };

        burgerBtn.addEventListener('click', () => toggleMenu());

        navLinks.forEach((link) => {
            link.addEventListener('click', () => toggleMenu(true));
        });

        document.addEventListener('click', (event) => {
            if (!event.target.closest('.header') && headerNav.classList.contains('is-open')) {
                toggleMenu(true);
            }
        });
    }

    /* ==========================================================================
       2. Автоматический слайдер в Hero (смена каждые 3 секунды по кругу)
       ========================================================================== */
    const heroSlides = document.querySelectorAll('.hero__slide');

    if (heroSlides.length > 1) {
        let currentSlideIndex = 0;

        setInterval(() => {
            heroSlides[currentSlideIndex].classList.remove('is-active');
            currentSlideIndex = (currentSlideIndex + 1) % heroSlides.length;
            heroSlides[currentSlideIndex].classList.add('is-active');
        }, 3000);
    }

    /* ==========================================================================
       3. Интерактивный калькулятор и синхронизация с корзиной заказа
       ========================================================================== */
    const transportInputs = document.querySelectorAll('input[name="transport"]');
    const distanceRange = document.getElementById('distance-range');
    const distanceOutput = document.getElementById('distance-output');
    const timeInputs = document.querySelectorAll('input[name="time-period"]');
    const loadersMinusBtn = document.getElementById('loaders-minus');
    const loadersPlusBtn = document.getElementById('loaders-plus');
    const loadersCountEl = document.getElementById('loaders-count');
    const counterWrapper = document.querySelector('.counter');
    const packingCheckbox = document.getElementById('packing-checkbox');

    const summaryTransport = document.getElementById('summary-transport');
    const summaryDistance = document.getElementById('summary-distance');
    const summaryTime = document.getElementById('summary-time');
    const summaryLoaders = document.getElementById('summary-loaders');
    const summaryPacking = document.getElementById('summary-packing');
    const summaryTotal = document.getElementById('summary-total');

    const orderCartDetails = document.getElementById('order-cart-details');
    const orderCartTotal = document.getElementById('order-cart-total');
    const hiddenOrderDetails = document.getElementById('hidden-order-details');
    const hiddenOrderTotal = document.getElementById('hidden-order-total');

    let loadersCount = 0;
    const MAX_LOADERS = 6;
    const loaderPricePerPerson = counterWrapper ? Number(counterWrapper.dataset.price) : 600;

    const formatPrice = (num) => {
        return `${Math.round(num).toLocaleString('ru-RU')} ₽`;
    };

    const formatLoadersText = (count) => {
        if (count === 0) return 'Не требуются';
        if (count === 1) return '1 грузчик';
        if (count >= 2 && count <= 4) return `${count} грузчика`;
        return `${count} грузчиков`;
    };

    const calculateTotal = () => {
        const activeTransport = document.querySelector('input[name="transport"]:checked');
        const activeTime = document.querySelector('input[name="time-period"]:checked');

        if (!activeTransport || !activeTime || !distanceRange) return;

        const transportName = activeTransport.dataset.name;
        const basePrice = Number(activeTransport.dataset.base);
        const ratePerKm = Number(activeTransport.dataset.rate);

        const distance = Number(distanceRange.value);
        const timeName = activeTime.dataset.name;
        const timeMultiplier = Number(activeTime.dataset.multiplier);

        const isPacking = packingCheckbox ? packingCheckbox.checked : false;
        const packingPrice = isPacking ? Number(packingCheckbox.dataset.price) : 0;

        const extraKm = Math.max(0, distance - 15);
        const singleLoaderPrice = (loaderPricePerPerson + extraKm * 15) * timeMultiplier;
        const loadersCost = loadersCount * singleLoaderPrice;

        const transportCost = (basePrice + distance * ratePerKm) * timeMultiplier;
        const totalCost = transportCost + loadersCost + packingPrice;

        const formattedTotal = formatPrice(totalCost);
        const loadersText = loadersCount === 0
            ? 'Не требуются'
            : `${formatLoadersText(loadersCount)} (${formatPrice(loadersCost)})`;
        const packingText = isPacking ? 'Да (+1 200 ₽)' : 'Нет';

        if (distanceOutput) distanceOutput.textContent = distance;
        if (summaryTransport) summaryTransport.textContent = transportName;
        if (summaryDistance) summaryDistance.textContent = `${distance} км`;
        if (summaryTime) summaryTime.textContent = timeName;
        if (summaryLoaders) summaryLoaders.textContent = loadersText;
        if (summaryPacking) summaryPacking.textContent = packingText;
        if (summaryTotal) summaryTotal.textContent = formattedTotal;

        if (orderCartDetails) {
            orderCartDetails.innerHTML = `
        <li class="order-cart__item"><span>Транспорт:</span> <strong>${transportName}</strong></li>
        <li class="order-cart__item"><span>Расстояние:</span> <strong>${distance} км</strong></li>
        <li class="order-cart__item"><span>Время подачи:</span> <strong>${timeName}</strong></li>
        <li class="order-cart__item"><span>Грузчики:</span> <strong>${loadersText}</strong></li>
        <li class="order-cart__item"><span>Упаковка мебели:</span> <strong>${packingText}</strong></li>
      `;
        }

        const cartLoadersShort = loadersCount === 0 ? 'Без грузчиков' : loadersText;
        const cartPackingShort = isPacking ? 'С упаковкой мебели' : 'Без упаковки';
        const orderSummaryString = `${transportName} • ${distance} км • ${timeName} • ${cartLoadersShort} • ${cartPackingShort}`;

        if (orderCartTotal) orderCartTotal.textContent = formattedTotal;
        if (hiddenOrderDetails) hiddenOrderDetails.value = orderSummaryString;
        if (hiddenOrderTotal) hiddenOrderTotal.value = formattedTotal;
    };

    transportInputs.forEach((input) => {
        input.addEventListener('change', calculateTotal);
    });

    if (distanceRange) {
        distanceRange.addEventListener('input', calculateTotal);
    }

    timeInputs.forEach((input) => {
        input.addEventListener('change', calculateTotal);
    });

    if (loadersMinusBtn && loadersPlusBtn && loadersCountEl) {
        loadersMinusBtn.addEventListener('click', () => {
            if (loadersCount > 0) {
                loadersCount -= 1;
                loadersCountEl.textContent = loadersCount;
                calculateTotal();
            }
        });

        loadersPlusBtn.addEventListener('click', () => {
            if (loadersCount < MAX_LOADERS) {
                loadersCount += 1;
                loadersCountEl.textContent = loadersCount;
                calculateTotal();
            }
        });
    }

    if (packingCheckbox) {
        packingCheckbox.addEventListener('change', calculateTotal);
    }

    const serviceLinks = document.querySelectorAll('[data-service-transport]');
    serviceLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const targetTransport = link.dataset.serviceTransport;
            const targetRadio = document.querySelector(`input[name="transport"][value="${targetTransport}"]`);
            if (targetRadio) {
                targetRadio.checked = true;
                calculateTotal();
            }
        });
    });

    calculateTotal();

    /* ==========================================================================
       4. Маска телефона и валидация формы заказа
       ========================================================================== */
    const orderForm = document.getElementById('order-form');
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    const nameError = document.getElementById('name-error');
    const phoneError = document.getElementById('phone-error');
    const orderSuccess = document.getElementById('order-success');

    if (phoneInput) {
        const formatPhoneNumber = (rawValue) => {
            let digits = rawValue.replace(/\D/g, '');

            // Если пользователь начал ввод с 7 или 8 — отбрасываем первую цифру, так как +7 уже подставляется
            if (digits.startsWith('7') || digits.startsWith('8')) {
                digits = digits.slice(1);
            }

            digits = digits.slice(0, 10);

            let formatted = '+7 ';
            if (digits.length > 0) {
                formatted += '(' + digits.slice(0, 3);
            }
            if (digits.length >= 4) {
                formatted += ') ' + digits.slice(3, 6);
            }
            if (digits.length >= 7) {
                formatted += '-' + digits.slice(6, 8);
            }
            if (digits.length >= 9) {
                formatted += '-' + digits.slice(8, 10);
            }

            return formatted;
        };

        phoneInput.addEventListener('input', (event) => {
            event.target.value = formatPhoneNumber(event.target.value);
        });

        phoneInput.addEventListener('focus', () => {
            if (!phoneInput.value.startsWith('+7')) {
                phoneInput.value = '+7 ';
            }
        });
    }

    if (orderForm) {
        orderForm.addEventListener('submit', (event) => {
            event.preventDefault();
            let isValid = true;

            const nameValue = nameInput.value.trim();
            if (nameValue.length < 2) {
                nameInput.classList.add('is-error');
                nameError.textContent = 'Введите ваше имя (минимум 2 символа)';
                isValid = false;
            } else {
                nameInput.classList.remove('is-error');
                nameError.textContent = '';
            }

            const phoneDigits = phoneInput.value.replace(/\D/g, '');
            if (phoneDigits.length < 11) {
                phoneInput.classList.add('is-error');
                phoneError.textContent = 'Введите корректный номер телефона';
                isValid = false;
            } else {
                phoneInput.classList.remove('is-error');
                phoneError.textContent = '';
            }

            if (!isValid) return;

            if (orderSuccess) {
                orderSuccess.hidden = false;
            }

            nameInput.value = '';
            phoneInput.value = '+7 ';

            setTimeout(() => {
                if (orderSuccess) {
                    orderSuccess.hidden = true;
                }
            }, 6000);
        });
    }
});
