document.addEventListener('DOMContentLoaded', () => {
    const hashPath = window.location.hash.substring(1);
    const currentPage = hashPath ? hashPath.split('/')[0] : 'index.html';

    let pageViews = Number(localStorage.getItem('pageViews')) || 0;
    pageViews++;
    localStorage.setItem('pageViews', pageViews);
    localStorage.setItem('lastVisitDate', new Date().toISOString());

    let clickCount = Number(localStorage.getItem('clickCount')) || 0;

    document.addEventListener('click', (event) => { // Added 'event' parameter
        clickCount++;
        localStorage.setItem('clickCount', clickCount);

        const clickedElement = event.target.tagName.toLowerCase();
        localStorage.setItem('lastClickedElement', clickedElement); // Renamed to avoid collision
    });

    let scrollData = JSON.parse(localStorage.getItem('scrollDepth')) || {};
    if (!scrollData[currentPage]) {
        scrollData[currentPage] = 0;
    }

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        const totalScrollable = documentHeight - windowHeight;
        if (totalScrollable <= 0) return;

        const currentScrollPercent = Math.round((scrollTop / totalScrollable) * 100);

        if (currentScrollPercent > scrollData[currentPage]) {
            scrollData[currentPage] = currentScrollPercent;
            localStorage.setItem('scrollDepth', JSON.stringify(scrollData));
        }
    });

    let lastTrackedTime = Date.now();

    const updateTimeSpent = () => {
        const timeData = JSON.parse(localStorage.getItem('timeSpent')) || {};
        const now = Date.now();
        const secondsPassed = Math.round((now - lastTrackedTime) / 1000);

        if (secondsPassed > 0) {
            timeData[currentPage] = (timeData[currentPage] || 0) + secondsPassed;
            localStorage.setItem('timeSpent', JSON.stringify(timeData));
            lastTrackedTime = now; // Reset delta baseline
        }
    };

    setInterval(updateTimeSpent, 5000);
    document.addEventListener('visibilitychange', () => document.hidden && updateTimeSpent());

    document.addEventListener('click', (event) => {
        let tracking = event.target.closest('[data-track]');
        if (!tracking) return;

        const trackId = tracking.getAttribute('data-track');
        let elementClicks = JSON.parse(localStorage.getItem('trackedElementsClicks')) || {};

        elementClicks[trackId] = (elementClicks[trackId] || 0) + 1;

        localStorage.setItem('trackedElementsClicks', JSON.stringify(elementClicks));
    });
});

document.addEventListener('click', (event) => {
    let tracking = event.target.closest('[data-track]')

    if (!tracking)
        return;

    const trackId = tracking.getAttribute('data-track')

    let element = JSON.parse(localStorage.getItem('clickElement')) || {};

    if (!element[trackId]){
        element[trackId] = 0;
    }

    localStorage.setItem('clickElement', JSON.stringify(element));
})

function saveEvent(eventObject){
    const objects = localStorage.getItem('pt_events') || '[]';

    let events = JSON.parse(objects);

    if (!Array.isArray(events)){
        events = [];
    }

    events.push(eventObject);

    localStorage.setItem('pt_events', JSON.stringify(events));
}


document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    let pageViewsData = JSON.parse(localStorage.getItem('pageViewsByPage')) || {};
    pageViewsData[currentPage] = (pageViewsData[currentPage] || 0) + 1;
    localStorage.setItem('pageViewsByPage', JSON.stringify(pageViewsData));

    let totalViews = Number(localStorage.getItem('pageViews')) || 0;
    localStorage.setItem('pageViews', totalViews + 1);
    localStorage.setItem('lastVisitDate', new Date().toISOString());

    let clickCount = Number(localStorage.getItem('clickCount')) || 0;

    document.addEventListener('click', (event) => {
        clickCount++;
        localStorage.setItem('clickCount', clickCount);

        const clickedElement = event.target.tagName.toLowerCase();
        localStorage.setItem('lastClickedElement', clickedElement);

        let tracking = event.target.closest('[data-track]');
        if (tracking) {
            const trackId = tracking.getAttribute('data-track');

            let elementClicks = JSON.parse(localStorage.getItem('trackedElementsClicks')) || {};
            elementClicks[trackId] = (elementClicks[trackId] || 0) + 1;
            localStorage.setItem('trackedElementsClicks', JSON.stringify(elementClicks));

            saveEvent({
                type: 'click',
                element: trackId,
                page: currentPage,
                timestamp: Date.now()
            });
        }
    });

    let scrollData = JSON.parse(localStorage.getItem('maxScrollDepth')) || {};
    if (!scrollData[currentPage]) {
        scrollData[currentPage] = 0;
    }

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        if (documentHeight === 0) return;

        const currentScrollPercent = Math.round(((scrollY + windowHeight) / documentHeight) * 100);

        if (currentScrollPercent > scrollData[currentPage] && currentScrollPercent <= 100) {
            scrollData[currentPage] = currentScrollPercent;
            localStorage.setItem('maxScrollDepth', JSON.stringify(scrollData));
        }
    });

    const startTime = Date.now(); // Зафиксировали момент входа

    const logFinalTimeAndScroll = () => {
        const now = Date.now();
        const secondsPassed = Math.round((now - startTime) / 1000);

        if (secondsPassed > 0) {
            const timeData = JSON.parse(localStorage.getItem('timeSpent')) || {};
            timeData[currentPage] = (timeData[currentPage] || 0) + secondsPassed;
            localStorage.setItem('timeSpent', JSON.stringify(timeData));

            saveEvent({
                type: 'page_exit',
                page: currentPage,
                timeSpentSeconds: secondsPassed,
                maxScrollPercent: scrollData[currentPage] || 0,
                timestamp: now
            });
        }
    };

    // уход пользователя (смена вкладки, сворачивание браузера)
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            logFinalTimeAndScroll();
        }
    });

    window.addEventListener('beforeunload', () => {
        logFinalTimeAndScroll();
    });
});
