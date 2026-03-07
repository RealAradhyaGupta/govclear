angular.module('govClearAdmin', ['ngRoute'])

  .config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {
    function authGuard($q) {
      var token = localStorage.getItem('gc_token');
      if (!token) {
        window.location.href = '#!/login';
        return $q.reject('unauthorized');
      }
      return $q.resolve();
    }
    authGuard.$inject = ['$q'];

    $routeProvider
      .when('/login', {
        templateUrl: 'app/views/login.html',
        controller: 'AuthCtrl'
      })
      .when('/dashboard', {
        templateUrl: 'app/views/dashboard.html',
        controller: 'DashboardCtrl',
        resolve: { auth: authGuard }
      })
      .when('/claims', {
        templateUrl: 'app/views/claims.html',
        controller: 'ClaimsCtrl',
        resolve: { auth: authGuard }
      })
      .when('/claim/:claimId', {
        templateUrl: 'app/views/claim-detail.html',
        controller: 'ClaimDetailCtrl',
        resolve: { auth: authGuard }
      })
      .when('/officers', {
        templateUrl: 'app/views/officers.html',
        controller: 'OfficersCtrl',
        resolve: { auth: authGuard }
      })
      .otherwise({ redirectTo: '/dashboard' });
  }])

  .filter('spaceToDash', function () {
    return function (input) {
      return input ? input.toLowerCase().replace(/\s+/g, '-') : '';
    };
  })

  .run(['$rootScope', '$location', function ($rootScope, $location) {
    $rootScope.official = JSON.parse(localStorage.getItem('gc_official') || 'null');

    $rootScope.logout = function () {
      localStorage.removeItem('gc_token');
      localStorage.removeItem('gc_official');
      $rootScope.official = null;
      $location.path('/login');
    };

    $rootScope.isActive = function (path) {
      return $location.path() === path;
    };
  }]);