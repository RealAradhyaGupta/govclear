angular.module('govClearAdmin', ['ngRoute'])
  .config(['$routeProvider', function($routeProvider) {
    $routeProvider
      .when('/', {
        template: '<h1>GovClear Admin</h1>'
      })
      .otherwise({
        redirectTo: '/'
      });
  }]);