angular.module('govClearAdmin').controller('ClaimsCtrl', [
    '$scope', '$timeout', 'ApiService',
    function ($scope, $timeout, ApiService) {

        $scope.claims = [];
        $scope.filters = { search: '', status: '', type: '', priority: '' };
        $scope.page = 1;
        $scope.limit = 20;
        $scope.totalPages = 1;
        $scope.loading = false;

        var debounceTimer;

        function loadClaims() {
            $scope.loading = true;
            var params = angular.extend({}, $scope.filters, { page: $scope.page, limit: $scope.limit });
            // Remove empty filters
            Object.keys(params).forEach(function (k) { if (!params[k]) delete params[k]; });

            ApiService.getClaims(params).then(function (res) {
                $scope.claims = res.claims || res.data || [];
                $scope.totalPages = res.totalPages || 1;
            }).catch(function (err) {
                console.error('Claims load error', err);
            }).finally(function () {
                $scope.loading = false;
            });
        }

        $scope.search = function () {
            $scope.page = 1;
            loadClaims();
        };

        $scope.reset = function () {
            $scope.filters = { search: '', status: '', type: '', priority: '' };
            $scope.page = 1;
            loadClaims();
        };

        $scope.prevPage = function () {
            if ($scope.page > 1) { $scope.page--; loadClaims(); }
        };

        $scope.nextPage = function () {
            if ($scope.page < $scope.totalPages) { $scope.page++; loadClaims(); }
        };

        $scope.quickUpdateStatus = function (claimId, newStatus) {
            ApiService.updateStatus(claimId, newStatus, '').then(function (res) {
                var updated = res.claim || res.data;
                if (updated) {
                    var i = $scope.claims.findIndex(function (c) { return c.claimId === claimId; });
                    if (i > -1) { $scope.claims[i].status = updated.status; }
                }
            }).catch(function (err) { console.error('Status update error', err); });
        };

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

        // Watch filters with 300ms debounce
        $scope.$watch('filters', function (newVal, oldVal) {
            if (newVal === oldVal) return;
            $timeout.cancel(debounceTimer);
            debounceTimer = $timeout(function () {
                $scope.page = 1;
                loadClaims();
            }, 300);
        }, true);

        loadClaims();
    }
]);
