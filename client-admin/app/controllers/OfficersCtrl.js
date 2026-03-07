angular.module('govClearAdmin').controller('OfficersCtrl', [
    '$scope', 'ApiService',
    function ($scope, ApiService) {

        $scope.officers = [];
        $scope.successMsg = '';
        $scope.errorMsg = '';
        $scope.newOfficer = { name: '', email: '', password: '', role: 'officer', department: '', designation: '' };

        function loadOfficers() {
            ApiService.getOfficers().then(function (res) {
                $scope.officers = res.officers || res.data || [];
            }).catch(function (err) { console.error('Load officers error', err); });
        }

        $scope.createOfficer = function () {
            var o = $scope.newOfficer;
            if (!o.name || !o.email || !o.password || !o.department || !o.designation) {
                $scope.errorMsg = 'All fields are required.';
                $scope.successMsg = '';
                return;
            }
            $scope.errorMsg = '';
            $scope.successMsg = '';
            ApiService.createOfficer(o).then(function () {
                $scope.successMsg = 'Officer created successfully.';
                $scope.newOfficer = { name: '', email: '', password: '', role: 'officer', department: '', designation: '' };
                loadOfficers();
            }).catch(function (err) {
                $scope.errorMsg = (err && err.message) || 'Failed to create officer.';
            });
        };

        $scope.deactivate = function (id) {
            if (!confirm('Deactivate this officer?')) return;
            ApiService.deleteOfficer(id).then(function () {
                loadOfficers();
            }).catch(function (err) {
                alert((err && err.message) || 'Failed to deactivate officer.');
            });
        };

        loadOfficers();
    }
]);
