angular.module('govClearAdmin').factory('ApiService', ['$http', '$q', function ($http, $q) {
    const BASE = 'http://localhost:8000/api';

    function headers() {
        var token = localStorage.getItem('gc_token');
        return { Authorization: token ? 'Bearer ' + token : '' };
    }

    function handle(promise) {
        return promise.then(function (res) { return res.data; })
            .catch(function (err) { return $q.reject(err.data || err); });
    }

    return {
        // Auth
        login: function (credentials) {
            return handle($http.post(BASE + '/auth/login', credentials));
        },
        getMe: function () {
            return handle($http.get(BASE + '/auth/me', { headers: headers() }));
        },

        // Claims
        getClaims: function (params) {
            return handle($http.get(BASE + '/claims', { headers: headers(), params: params }));
        },
        getClaimById: function (id) {
            return handle($http.get(BASE + '/claims/' + id, { headers: headers() }));
        },
        updateStatus: function (id, status, note) {
            return handle($http.patch(BASE + '/claims/' + id + '/status', { status: status, note: note }, { headers: headers() }));
        },
        assignOfficer: function (id, officerId) {
            return handle($http.patch(BASE + '/claims/' + id + '/assign', { officerId: officerId }, { headers: headers() }));
        },
        addNote: function (id, note) {
            return handle($http.patch(BASE + '/claims/' + id + '/notes', { note: note }, { headers: headers() }));
        },

        // Officers
        getOfficers: function () {
            return handle($http.get(BASE + '/officers', { headers: headers() }));
        },
        createOfficer: function (data) {
            return handle($http.post(BASE + '/officers', data, { headers: headers() }));
        },
        updateOfficer: function (id, data) {
            return handle($http.patch(BASE + '/officers/' + id, data, { headers: headers() }));
        },
        deleteOfficer: function (id) {
            return handle($http.delete(BASE + '/officers/' + id, { headers: headers() }));
        }
    };
}]);
