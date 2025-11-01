import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Users, FileText, CheckCircle, XCircle, Clock, DollarSign, TrendingUp, AlertTriangle, ArrowLeft, Home } from "lucide-react";
import apiRequest from "../lib/apiRequest";

function AdminDashboard() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDummyData, setUsingDummyData] = useState(false);
  const [stats, setStats] = useState({
    totalClaims: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    totalAmount: 0
  });

  // Dummy data for fallback
  const dummyData = [
    {
      id: 1,
      claim_amount: "1250.00",
      claim_type: "Medical",
      description: "Emergency room visit for chest pain. Underwent ECG and blood tests.",
      location: "New York, NY",
      status: "pending",
      user_id: 101,
      ai_suggestion: "Approve"
    },
    {
      id: 2,
      claim_amount: "850.50",
      claim_type: "Dental",
      description: "Root canal treatment and crown placement.",
      location: "Los Angeles, CA",
      status: "approved",
      user_id: 102,
      ai_suggestion: "Approve"
    },
    {
      id: 3,
      claim_amount: "2500.00",
      claim_type: "Emergency",
      description: "Ambulance service and emergency surgery for appendicitis.",
      location: "Chicago, IL",
      status: "pending",
      user_id: 103,
      ai_suggestion: "Review"
    },
    {
      id: 4,
      claim_amount: "150.00",
      claim_type: "Vision",
      description: "Annual eye exam and prescription glasses.",
      location: "Miami, FL",
      status: "approved",
      user_id: 104,
      ai_suggestion: "Approve"
    },
    {
      id: 5,
      claim_amount: "5000.00",
      claim_type: "Medical",
      description: "Suspicious claim with inconsistent documentation.",
      location: "Unknown",
      status: "rejected",
      user_id: 105,
      ai_suggestion: "Reject"
    },
    {
      id: 6,
      claim_amount: "320.75",
      claim_type: "Prescription",
      description: "Monthly prescription medications for diabetes management.",
      location: "Houston, TX",
      status: "pending",
      user_id: 106,
      ai_suggestion: "Approve"
    }
  ];

  useEffect(() => {
    fetchClaims();
  }, []);

const fetchClaims = async () => {
  try {
    const response = await apiRequest.get('/claims');

    // ✅ Transform backend data to match frontend expectation
    const mappedData = (response.data || []).map((item, index) => ({
      id: item.id || index + 1, // if no id provided
      user_id: item.userId,
      description: item.description,
      claim_type: item.claimType,
      claim_amount: item.claimAmount,
      location: item.location,
      status: item.status || "pending",
      ai_suggestion: item.aiSuggestion || "Review" // optional field
    }));

    if (mappedData.length > 0) {
      setClaims(mappedData);
      calculateStats(mappedData);
      setUsingDummyData(false);
    } else {
      // fallback to dummy data
      setClaims(dummyData);
      calculateStats(dummyData);
      setUsingDummyData(true);
    }
  } catch (error) {
    console.error("Error fetching claims:", error);
    // fallback to dummy data
    setClaims(dummyData);
    calculateStats(dummyData);
    setUsingDummyData(true);
  } finally {
    setLoading(false);
  }
};


  const calculateStats = (claimsData) => {
    const stats = {
      totalClaims: claimsData.length,
      pendingClaims: claimsData.filter(c => c.status === 'pending').length,
      approvedClaims: claimsData.filter(c => c.status === 'approved').length,
      rejectedClaims: claimsData.filter(c => c.status === 'rejected').length,
      totalAmount: claimsData.reduce((sum, c) => sum + parseFloat(c.claim_amount || 0), 0)
    };
    setStats(stats);
  };

  const handleClaimAction = async (claimId, action) => {
    try {
      await apiRequest.patch(`/users/claims/${claimId}`, { status: action });
      fetchClaims(); // Refresh data
    } catch (error) {
      console.error(`Error ${action} claim:`, error);
      alert(`Error ${action} claim. Please try again.`);
    }
  };

  // Prepare chart data
  const claimTypeData = claims.reduce((acc, claim) => {
    const type = claim.claim_type || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(claimTypeData).map(([type, count]) => ({
    type,
    count
  }));

  const statusData = [
    { name: 'Pending', value: stats.pendingClaims, color: '#f59e0b' },
    { name: 'Approved', value: stats.approvedClaims, color: '#10b981' },
    { name: 'Rejected', value: stats.rejectedClaims, color: '#ef4444' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAISuggestionColor = (suggestion) => {
    switch (suggestion?.toLowerCase()) {
      case 'approve': return 'text-green-600';
      case 'reject': return 'text-red-600';
      case 'review': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-gray-600">Claims Management & Analytics</p>
                  {usingDummyData && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                      Demo Data
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </button>
              <div className="text-sm text-gray-500">
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Claims</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalClaims}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingClaims}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-3xl font-bold text-green-600">{stats.approvedClaims}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-3xl font-bold text-red-600">{stats.rejectedClaims}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-3xl font-bold text-gray-900">${stats.totalAmount.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Claims by Type */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Claims by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Claims Table */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Claims</h3>
              {usingDummyData && (
                <div className="flex items-center gap-2 text-sm text-yellow-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Showing demo data - Backend not connected</span>
                </div>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Suggestion</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {claims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{claim.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {claim.claim_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${parseFloat(claim.claim_amount || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {claim.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {claim.location || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(claim.status)}`}>
                        {claim.status || 'pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-gray-400" />
                        <span className={`font-medium ${getAISuggestionColor(claim.ai_suggestion)}`}>
                          {claim.ai_suggestion || 'Analyzing...'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {claim.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleClaimAction(claim.id, 'approved')}
                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleClaimAction(claim.id, 'rejected')}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-500 text-xs">
                          {claim.status === 'approved' ? 'Approved' : 'Rejected'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {claims.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No claims found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;