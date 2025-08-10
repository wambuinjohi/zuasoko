import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ArrowRight,
  Eye,
  Ban,
  CheckCircle,
  Truck,
  ShoppingCart,
  Sprout,
} from "lucide-react";
import { useAuthStore } from "../../store/auth";
import toast from "react-hot-toast";

interface User {
  id: string;
  phone: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  profile?: any;
  verified?: boolean;
  county?: string;
  createdAt?: string;
}

export default function UserManagementPage() {
  const { token, user } = useAuthStore();

  // Check authentication
  React.useEffect(() => {
    if (!token || !user || user.role !== "ADMIN") {
      // Authentication/authorization check
      return;
    }
  }, [token, user]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/admin/users");

      const data = response.data || response;
      if (data.success) {
        // Transform data to match interface
        const transformedUsers = data.users.map((user: any) => ({
          id: user.id,
          phone: user.phone,
          email: user.email || '',
          firstName: user.first_name || user.firstName || '',
          lastName: user.last_name || user.lastName || '',
          role: user.role,
          status: user.status || (user.verified ? 'approved' : 'pending'),
          verified: user.verified,
          county: user.county || 'N/A',
          createdAt: user.created_at || user.createdAt
        }));
        setUsers(transformedUsers);
      }
    } catch (error: any) {
      console.error("Error fetching users:", error.message);

      toast.error(`Failed to fetch users: ${error.response?.data?.message || error.message}`);

      // Use fallback users from API response if available, otherwise empty array
      const fallbackUsers = error.response?.data?.fallback_users || [];

      // Transform fallback users to match interface
      const transformedUsers = fallbackUsers.map((user: any) => ({
        id: user.id,
        phone: user.phone,
        email: user.email || '',
        firstName: user.first_name || user.firstName || '',
        lastName: user.last_name || user.lastName || '',
        role: user.role,
        status: user.status || (user.verified ? 'approved' : 'pending'),
        verified: user.verified,
        county: user.county || 'N/A',
        createdAt: user.created_at || user.createdAt
      }));

      setUsers(transformedUsers);
    } finally {
      setLoading(false);
    }
  };

  const approveUser = async (userId: string) => {
    try {
      await apiService.post(`/admin/users/${userId}/approve`);

      toast.success("User approved successfully");
      
      // Update local state
      setUsers(users.map(user => 
        user.id === userId 
          ? { ...user, status: 'approved', verified: true }
          : user
      ));
    } catch (error) {
      console.error("Error approving user:", error);
      toast.error("Failed to approve user");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search and filters
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = selectedRole === "all" || user.role === selectedRole;
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800";
      case "FARMER":
        return "bg-green-100 text-green-800";
      case "CUSTOMER":
        return "bg-blue-100 text-blue-800";
      case "DRIVER":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "suspended":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // User action functions
  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setShowUserModal(true);
    setActiveDropdown(null);
  };

  const handleApproveUser = async (user: User) => {
    try {
      await apiService.post(`/admin/users/${user.id}/approve`);
      toast.success(`${user.firstName} ${user.lastName} has been approved`);
      fetchUsers(); // Refresh the list
    } catch (error) {
      toast.error('Failed to approve user');
    }
    setActiveDropdown(null);
  };

  const handleSuspendUser = async (user: User) => {
    try {
      await apiService.post(`/admin/users/${user.id}/suspend`);
      toast.success(`${user.firstName} ${user.lastName} has been suspended`);
      fetchUsers(); // Refresh the list
    } catch (error) {
      toast.error('Failed to suspend user');
    }
    setActiveDropdown(null);
  };

  const handleDeleteUser = async (user: User) => {
    if (user.role === 'ADMIN') {
      toast.error('Cannot delete admin users');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      try {
        await apiService.delete(`/admin/users/${user.id}`);
        toast.success('User deleted successfully');
        fetchUsers(); // Refresh the list
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
    setActiveDropdown(null);
  };

  const toggleDropdown = (userId: string) => {
    const newValue = activeDropdown === userId ? null : userId;
    setActiveDropdown(newValue);
    // Temporary debug to ensure functionality works
    if (newValue) {
      console.log('Dropdown opened for user:', userId);
    } else {
      console.log('Dropdown closed');
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-menu') && !target.closest('.dropdown-button')) {
        setActiveDropdown(null);
      }
    };

    if (activeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [activeDropdown]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <p className="text-gray-600">
                  Manage user accounts, approve registrations, and monitor user activity.
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">
                  Total Users: {users.length}
                </span>
                <span className="text-sm text-yellow-600">
                  Pending: {users.filter(u => u.status === 'pending').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>

              {/* Role Filter */}
              <div>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="all">All Roles</option>
                  <option value="FARMER">Farmers</option>
                  <option value="CUSTOMER">Customers</option>
                  <option value="DRIVER">Drivers</option>
                  <option value="ADMIN">Admins</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {user.firstName[0]}{user.lastName[0]}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-gray-500">ID: {user.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center text-sm text-gray-900">
                            <Phone className="w-4 h-4 mr-2 text-gray-400" />
                            {user.phone}
                          </div>
                          {user.email && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Mail className="w-4 h-4 mr-2 text-gray-400" />
                              {user.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                          {user.county}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="relative">
                          <button
                            onClick={() => toggleDropdown(user.id)}
                            className="dropdown-button text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeDropdown === user.id && (
                            <div
                              className="dropdown-menu absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl py-1 border border-gray-200"
                              style={{ zIndex: 1000 }}
                            >
                              <button
                                onClick={() => handleViewUser(user)}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                <Eye className="w-4 h-4 mr-3" />
                                View Details
                              </button>

                              {user.status === 'pending' && (
                                <button
                                  onClick={() => handleApproveUser(user)}
                                  className="flex items-center w-full px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                                >
                                  <CheckCircle className="w-4 h-4 mr-3" />
                                  Approve User
                                </button>
                              )}

                              {user.status === 'approved' && user.role !== 'ADMIN' && (
                                <button
                                  onClick={() => handleSuspendUser(user)}
                                  className="flex items-center w-full px-4 py-2 text-sm text-orange-700 hover:bg-orange-50"
                                >
                                  <Ban className="w-4 h-4 mr-3" />
                                  Suspend User
                                </button>
                              )}

                              {user.role !== 'ADMIN' && (
                                <button
                                  onClick={() => handleDeleteUser(user)}
                                  className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4 mr-3" />
                                  Delete User
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try adjusting your search or filter criteria.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">User Details</h3>
                  <button
                    onClick={() => setShowUserModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    {selectedUser.role === 'ADMIN' && <ShieldCheck className="w-5 h-5 text-red-500 mr-3" />}
                    {selectedUser.role === 'FARMER' && <Sprout className="w-5 h-5 text-green-500 mr-3" />}
                    {selectedUser.role === 'CUSTOMER' && <ShoppingCart className="w-5 h-5 text-blue-500 mr-3" />}
                    {selectedUser.role === 'DRIVER' && <Truck className="w-5 h-5 text-purple-500 mr-3" />}
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {selectedUser.firstName} {selectedUser.lastName}
                      </h4>
                      <p className="text-sm text-gray-500">{selectedUser.role}</p>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-sm text-gray-900">{selectedUser.phone}</span>
                    </div>

                    <div className="flex items-center">
                      <Mail className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-sm text-gray-900">{selectedUser.email}</span>
                    </div>

                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-sm text-gray-900">{selectedUser.county}</span>
                    </div>

                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-sm text-gray-900">
                        Joined {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <div className="w-4 h-4 mr-3 flex items-center justify-center">
                        <div className={`w-2 h-2 rounded-full ${
                          selectedUser.status === 'approved' ? 'bg-green-500' :
                          selectedUser.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                      </div>
                      <span className="text-sm text-gray-900 capitalize">{selectedUser.status}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
