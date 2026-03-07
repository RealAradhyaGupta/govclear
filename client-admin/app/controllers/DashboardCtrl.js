angular.module('govClearAdmin').controller('DashboardCtrl', [
    '$scope', '$rootScope', '$timeout', '$interval', 'ApiService',
    function ($scope, $rootScope, $timeout, $interval, ApiService) {

        var chartStatus, chartType, chartWeek;
        var refreshInterval;

        $scope.totalClaims = 0;
        $scope.pendingClaims = 0;
        $scope.resolvedThisMonth = 0;
        $scope.avgResolutionDays = '—';
        $scope.recentClaims = [];

        // Greeting
        var hour = new Date().getHours();
        $scope.greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        $scope.todayDate = new Date();

        $scope.getStatusClass = function (status) {
            var map = {
                'Pending': 'status-pending',
                'Under Review': 'status-under-review',
                'In Progress': 'status-in-progress',
                'Resolved': 'status-resolved',
                'Rejected': 'status-rejected'
            };
            return map[status] || 'status-pending';
        };

        function getWeekNumber(d) {
            var date = new Date(d);
            var jan1 = new Date(date.getFullYear(), 0, 1);
            return Math.ceil((((date - jan1) / 86400000) + jan1.getDay() + 1) / 7);
        }

        function loadData() {
            ApiService.getClaims({ limit: 500 }).then(function (res) {
                var claims = res.claims || res.data || [];
                var now = new Date();
                var thisYear = now.getFullYear();
                var thisMonth = now.getMonth();

                $scope.totalClaims = claims.length;
                $scope.pendingClaims = claims.filter(function (c) { return c.status === 'Pending'; }).length;

                var resolvedThisMonth = claims.filter(function (c) {
                    if (c.status !== 'Resolved') return false;
                    var d = new Date(c.createdAt);
                    return d.getFullYear() === thisYear && d.getMonth() === thisMonth;
                });
                $scope.resolvedThisMonth = resolvedThisMonth.length;

                var resolvedAll = claims.filter(function (c) {
                    if (c.status !== 'Resolved' || !c.resolvedAt) return false;
                    return new Date(c.resolvedAt) >= new Date(c.createdAt); // guard against bad seed data
                });
                if (resolvedAll.length > 0) {
                    var total = resolvedAll.reduce(function (sum, c) {
                        return sum + (new Date(c.resolvedAt) - new Date(c.createdAt));
                    }, 0);
                    $scope.avgResolutionDays = (total / resolvedAll.length / 86400000).toFixed(1);
                } else {
                    $scope.avgResolutionDays = '—';
                }

                var sorted = claims.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
                $scope.recentClaims = sorted.slice(0, 10);

                // Chart data
                var statusLabels = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];
                var statusCounts = statusLabels.map(function (s) {
                    return claims.filter(function (c) { return c.status === s; }).length;
                });

                var typeLabels = ['Road Damage', 'Water Supply', 'Electricity', 'Sanitation', 'Other'];
                var typeCounts = typeLabels.map(function (t) {
                    return claims.filter(function (c) { return c.incidentType === t; }).length;
                });

                // Last 8 weeks
                var weekMap = {};
                claims.forEach(function (c) {
                    var wk = 'W' + getWeekNumber(c.createdAt);
                    weekMap[wk] = (weekMap[wk] || 0) + 1;
                });
                var weekKeys = Object.keys(weekMap).sort().slice(-8);
                var weekCounts = weekKeys.map(function (k) { return weekMap[k]; });

                $timeout(function () { $scope.initCharts(statusLabels, statusCounts, typeLabels, typeCounts, weekKeys, weekCounts); }, 100);
            }).catch(function (err) {
                console.error('Dashboard load error', err);
            });
        }

        $scope.initCharts = function (sLabels, sCounts, tLabels, tCounts, wLabels, wCounts) {
            // Destroy old charts
            if (chartStatus) { chartStatus.destroy(); }
            if (chartType) { chartType.destroy(); }
            if (chartWeek) { chartWeek.destroy(); }

            var ctxS = document.getElementById('statusChart');
            var ctxT = document.getElementById('typeChart');
            var ctxW = document.getElementById('weekChart');
            if (!ctxS || !ctxT || !ctxW) return;

            chartStatus = new Chart(ctxS, {
                type: 'doughnut',
                data: {
                    labels: sLabels,
                    datasets: [{ data: sCounts, backgroundColor: ['#EAB308', '#3B82F6', '#F97316', '#22C55E', '#EF4444'], borderWidth: 2 }]
                },
                options: { plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }, cutout: '65%' }
            });

            chartType = new Chart(ctxT, {
                type: 'bar',
                data: {
                    labels: tLabels,
                    datasets: [{ label: 'Claims', data: tCounts, backgroundColor: '#0D7377', borderRadius: 6 }]
                },
                options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
            });

            chartWeek = new Chart(ctxW, {
                type: 'line',
                data: {
                    labels: wLabels,
                    datasets: [{ label: 'Submitted', data: wCounts, borderColor: '#0D7377', backgroundColor: 'rgba(13,115,119,0.1)', fill: true, tension: 0.4, pointRadius: 4 }]
                },
                options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
            });
        };

        loadData();
        refreshInterval = $interval(loadData, 60000);

        $scope.$on('$destroy', function () {
            $interval.cancel(refreshInterval);
            if (chartStatus) chartStatus.destroy();
            if (chartType) chartType.destroy();
            if (chartWeek) chartWeek.destroy();
        });
    }
]);
