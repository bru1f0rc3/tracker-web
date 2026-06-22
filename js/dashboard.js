document.addEventListener('DOMContentLoaded', () => {
    const emptyState = document.getElementById('empty-state');
    const statsBlocks = document.querySelectorAll('.stats-block, table, #page-views-list, #time-per-page-list'); // Собираем блоки для скрытия/показа
    const clearBtn = document.getElementById('clear-stats-btn');

    const statTotalClicks = document.getElementById('stat-total-clicks');
    const statTopElement = document.getElementById('stat-top-element');
    const statAvgScroll = document.getElementById('stat-avg-scroll');
    const statTotalPageviews = document.getElementById('stat-total-pageviews');

    const pageViewsList = document.getElementById('page-views-list');
    const timePerPageList = document.getElementById('time-per-page-list');
    const eventsLogTableBody = document.getElementById('events-log');

    function renderDashboard() {
        const events = JSON.parse(localStorage.getItem('pt_events')) || [];
        const pageViewsData = JSON.parse(localStorage.getItem('pageViewsByPage')) || {};
        const timeSpentData = JSON.parse(localStorage.getItem('timeSpent')) || {};
        const scrollData = JSON.parse(localStorage.getItem('maxScrollDepth')) || {};

        const hasData = events.length > 0 || Object.keys(pageViewsData).length > 0;

        if (!hasData) {
            if (emptyState) emptyState.style.display = 'block';
            statsBlocks.forEach(block => block.style.display = 'none');
            return;
        } else {
            if (emptyState) emptyState.style.display = 'none';
            statsBlocks.forEach(block => block.style.display = ''); // Возвращаем дефолтный дисплей
        }

        if (pageViewsList) pageViewsList.innerHTML = '';
        if (timePerPageList) timePerPageList.innerHTML = '';
        if (eventsLogTableBody) eventsLogTableBody.innerHTML = '';

        const totalClicks = events.filter(ev => ev.type === 'click').length;
        if (statTotalClicks) statTotalClicks.textContent = totalClicks;

        const clickFrequency = {};
        let topElement = '—';
        let maxClicksCount = 0;

        events.forEach(ev => {
            if (ev.type === 'click' && ev.element) {
                clickFrequency[ev.element] = (clickFrequency[ev.element] || 0) + 1;
                if (clickFrequency[ev.element] > maxClicksCount) {
                    maxClicksCount = clickFrequency[ev.element];
                    topElement = ev.element;
                }
            }
        });
        if (statTopElement) statTopElement.textContent = topElement;

        const scrollValues = Object.values(scrollData);
        let maxOrAvgScroll = 0;
        if (scrollValues.length > 0) {
            const sumScroll = scrollValues.reduce((sum, val) => sum + val, 0);
            maxOrAvgScroll = Math.round(sumScroll / scrollValues.length);
        }
        if (statAvgScroll) statAvgScroll.textContent = `${maxOrAvgScroll}%`;

        const totalPageViews = Object.values(pageViewsData).reduce((sum, val) => sum + val, 0);
        if (statTotalPageviews) statTotalPageviews.textContent = totalPageViews;

        if (pageViewsList) {
            Object.entries(pageViewsData).forEach(([page, views]) => {
                const li = document.createElement('li');
                li.textContent = `${page} — ${views} просмотра`;
                pageViewsList.appendChild(li);
            });
        }

        if (timePerPageList) {
            Object.entries(timeSpentData).forEach(([page, seconds]) => {
                const li = document.createElement('li');
                li.textContent = `${page} — ${seconds} сек`;
                timePerPageList.appendChild(li);
            });
        }

        if (eventsLogTableBody) {
            const recentEvents = events.slice(-20).reverse();

            recentEvents.forEach(ev => {
                const tr = document.createElement('tr');

                const timeString = ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : '—';

                tr.innerHTML = `
                    <td><strong>${ev.type || '—'}</strong></td>
                    <td>${ev.element || ev.maxScrollPercent ? `скролл: ${ev.maxScrollPercent}%` : '—'}</td>
                    <td>${ev.page || '—'}</td>
                    <td>${timeString}</td>
                `;
                eventsLogTableBody.appendChild(tr);
            });
        }
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите удалить всю накопленную статистику?')) {
                localStorage.removeItem('pt_events');
                localStorage.removeItem('pageViewsByPage');
                localStorage.removeItem('timeSpent');
                localStorage.removeItem('maxScrollDepth');
                localStorage.removeItem('pageViews');
                localStorage.removeItem('clickCount');
                localStorage.removeItem('lastClickedElement');
                localStorage.removeItem('trackedElementsClicks');

                renderDashboard();
            }
        });
    }

    renderDashboard();
});