angular.module('govClearAdmin').controller('ClaimDetailCtrl', [
    '$scope', '$routeParams', '$location', 'ApiService',
    function ($scope, $routeParams, $location, ApiService) {

        var claimId = $routeParams.claimId;

        $scope.claim = null;
        $scope.officers = [];
        $scope.statusUpdate = { status: '', note: '' };

        // Officer assignment — MUST be an object property (dot rule).
        // The entire form is inside ng-if="claim" which creates a child scope.
        // Primitives on child scopes shadow the parent; object properties do not.
        $scope.assignment = { officerId: '' };
        $scope.assignMessage = '';
        $scope.assignError = '';

        // Status update state
        $scope.successMsg = '';
        $scope.errorMsg = '';

        // ── Helpers ────────────────────────────────────────────────────────────

        $scope.getFileUrl = function (filename) {
            return 'http://localhost:8000/uploads/' + filename;
        };

        $scope.goBack = function () { $location.path('/claims'); };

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

        $scope.getDotColor = function (status) {
            var map = {
                'Pending': '#EAB308',
                'Under Review': '#3B82F6',
                'In Progress': '#F97316',
                'Resolved': '#22C55E',
                'Rejected': '#EF4444'
            };
            return map[status] || '#9CA3AF';
        };

        // ── Data loaders ───────────────────────────────────────────────────────

        function loadClaim() {
            ApiService.getClaimById(claimId).then(function (res) {
                $scope.claim = res.claim || res.data || res;
                // Pre-select currently assigned officer (reads through child scope)
                var at = $scope.claim.assignedTo;
                $scope.assignment.officerId = (at && at._id) ? at._id : (at || '');
                console.log('Claim loaded:', $scope.claim.claimId, '| assignedTo:', $scope.claim.assignedTo);
            }).catch(function (err) {
                console.error('Load claim error', err);
            });
        }

        function loadOfficers() {
            ApiService.getOfficers().then(function (res) {
                // API returns { success:true, officers:[...] }
                // handle() unwraps res.data so we receive the object directly
                $scope.officers = res.officers || res.data || [];
                console.log('Officers loaded:', $scope.officers.length, $scope.officers.map(function (o) { return o.name; }));
            }).catch(function (err) {
                console.error('Load officers error', err);
            });
        }

        // ── Status update ──────────────────────────────────────────────────────

        $scope.updateStatus = function () {
            if (!$scope.statusUpdate.status) return;
            $scope.successMsg = '';
            $scope.errorMsg = '';
            ApiService.updateStatus(claimId, $scope.statusUpdate.status, $scope.statusUpdate.note)
                .then(function () {
                    $scope.successMsg = 'Status updated successfully.';
                    $scope.statusUpdate = { status: '', note: '' };
                    loadClaim();
                }).catch(function (err) {
                    $scope.errorMsg = (err && err.message) || 'Failed to update status.';
                });
        };

        // ── Officer assignment ─────────────────────────────────────────────────

        $scope.assignOfficer = function () {
            console.log('assignOfficer called | assignment.officerId:', $scope.assignment.officerId);

            if (!$scope.assignment.officerId || $scope.assignment.officerId === '') {
                $scope.assignError = 'Please select an officer first.';
                return;
            }
            $scope.assignError = '';
            $scope.assignMessage = '';

            ApiService.assignOfficer(claimId, $scope.assignment.officerId)
                .then(function (res) {
                    var updatedClaim = res.claim || res.data || res;
                    var officerName = updatedClaim.assignedTo && updatedClaim.assignedTo.name
                        ? updatedClaim.assignedTo.name
                        : 'Officer';
                    $scope.assignMessage = 'Officer assigned: ' + officerName;
                    loadClaim();
                })
                .catch(function (err) {
                    $scope.assignError = (err && err.message) || 'Failed to assign officer. Try again.';
                    console.error('Assign officer error:', err);
                });
        };

        // ── Add note (standalone, separate from status update) ─────────────────

        $scope.addNote = function () {
            if (!$scope.newNote) return;
            ApiService.addNote(claimId, $scope.newNote).then(function () {
                $scope.successMsg = 'Note added.';
                $scope.newNote = '';
                loadClaim();
            }).catch(function (err) {
                $scope.errorMsg = (err && err.message) || 'Failed to add note.';
            });
        };

        // ── Init ───────────────────────────────────────────────────────────────

        loadClaim();
        loadOfficers();
    }
]);
