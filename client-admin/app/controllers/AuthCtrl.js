angular.module('govClearAdmin').controller('AuthCtrl', [
    '$scope', '$location', '$rootScope', 'ApiService',
    function ($scope, $location, $rootScope, ApiService) {
        if (localStorage.getItem('gc_token')) { $location.path('/dashboard'); return; }

        $scope.credentials = { email: '', password: '' };
        $scope.loading = false;
        $scope.error = '';

        $scope.login = function () {
            if (!$scope.credentials.email || !$scope.credentials.password) {
                $scope.error = 'Please enter both email and password.';
                return;
            }
            $scope.loading = true;
            $scope.error = '';
            ApiService.login($scope.credentials).then(function (res) {
                localStorage.setItem('gc_token', res.token);
                localStorage.setItem('gc_official', JSON.stringify(res.official));
                $rootScope.official = res.official;
                $location.path('/dashboard');
            }).catch(function (err) {
                $scope.error = (err && err.message) || 'Invalid email or password.';
            }).finally(function () {
                $scope.loading = false;
            });
        };
    }
]);
