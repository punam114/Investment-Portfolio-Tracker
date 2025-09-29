import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAssets, addAsset, deleteAsset, registerUser } from '../utils/api';
import Charts from '../components/Charts';

function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [assets, setAssets] = useState([]);
  const [newAsset, setNewAsset] = useState({ name: '', symbol: '', quantity: 0, price: 0, type: 'stock' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAssets = async () => {
      if (currentUser) {
        try {
          // Register user in backend
          await registerUser({
            firebaseUid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName || currentUser.email
          });
          
          // Load assets
          const assetsData = await getAssets(currentUser.uid);
          setAssets(assetsData);
        } catch (error) {
          console.error('Error loading assets:', error);
          setAssets([]);
        }
        setLoading(false);
      }
    };
    
    loadAssets();
  }, [currentUser]);

  const handleAddAsset = async () => {
    if (newAsset.name && newAsset.quantity > 0 && newAsset.price > 0) {
      try {
        const assetData = {
          ...newAsset,
          userId: currentUser.uid
        };
        await addAsset(assetData);
        setNewAsset({ name: '', symbol: '', quantity: 0, price: 0, type: 'stock' });
        
        // Reload assets
        const updatedAssets = await getAssets(currentUser.uid);
        setAssets(updatedAssets);
      } catch (error) {
        console.error('Error adding asset:', error);
      }
    }
  };

  const handleDeleteAsset = async (assetId) => {
    try {
      await deleteAsset(assetId);
      // Reload assets
      const updatedAssets = await getAssets(currentUser.uid);
      setAssets(updatedAssets);
    } catch (error) {
      console.error('Error deleting asset:', error);
    }
  };

  // Safe calculation of total value with fallbacks
  const totalValue = assets.reduce((total, asset) => {
    const quantity = Number(asset.quantity) || 0;
    const price = Number(asset.price) || 0;
    return total + (quantity * price);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">Dashboard</h1>
          <p className="text-gray-400">Manage your investment portfolio</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 mt-32 gap-6 mb-8">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700/50 shadow-xl">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
              Portfolio Summary
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Total Value</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                  ${totalValue.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Assets</p>
                <p className="text-xl text-white">{assets.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700/50 shadow-xl">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
              Add New Asset
            </h2>
            <div className="space-y-4">
              <select
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                value={newAsset.type}
                onChange={(e) => setNewAsset({...newAsset, type: e.target.value})}
              >
                <option value="stock">Stock</option>
                <option value="crypto">Cryptocurrency</option>
                <option value="other">Other</option>
              </select>
              <input
                type="text"
                placeholder="Asset Name"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                value={newAsset.name}
                onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
              />
              <input
                type="text"
                placeholder="Symbol"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                value={newAsset.symbol}
                onChange={(e) => setNewAsset({...newAsset, symbol: e.target.value})}
              />
              <input
                type="number"
                placeholder="Quantity"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                value={newAsset.quantity}
                onChange={(e) => setNewAsset({...newAsset, quantity: parseFloat(e.target.value) || 0})}
              />
              <input
                type="number"
                placeholder="Price"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                value={newAsset.price}
                onChange={(e) => setNewAsset({...newAsset, price: parseFloat(e.target.value) || 0})}
              />
              <button
                onClick={handleAddAsset}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium"
              >
                Add Asset
              </button>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <Charts assets={assets} />
        </div>

        <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700/50 shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            Your Assets
          </h2>
          {assets.length === 0 ? (
            <p className="text-gray-400">No assets yet. Add some to your portfolio.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-gray-700 rounded-lg">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-gray-300">Type</th>
                    <th className="px-4 py-2 text-left text-gray-300">Name</th>
                    <th className="px-4 py-2 text-left text-gray-300">Symbol</th>
                    <th className="px-4 py-2 text-left text-gray-300">Quantity</th>
                    <th className="px-4 py-2 text-left text-gray-300">Price</th>
                    <th className="px-4 py-2 text-left text-gray-300">Value</th>
                    <th className="px-4 py-2 text-left text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map(asset => {
                    // Safe data extraction with fallbacks
                    const quantity = Number(asset.quantity) || 0;
                    const price = Number(asset.price) || 0;
                    const value = quantity * price;
                    
                    return (
                      <tr key={asset._id || asset.id} className="border-t border-gray-600">
                        <td className="px-4 py-3 text-white capitalize">{asset.type || 'other'}</td>
                        <td className="px-4 py-3 text-white">{asset.name || 'Unnamed Asset'}</td>
                        <td className="px-4 py-3 text-white">{asset.symbol || 'N/A'}</td>
                        <td className="px-4 py-3 text-white">{quantity}</td>
                        <td className="px-4 py-3 text-white">${price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-white">${value.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleDeleteAsset(asset._id || asset.id)}
                            className="bg-gradient-to-r from-red-500 to-red-600 text-white py-2 px-4 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;