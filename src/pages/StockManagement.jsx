// src/pages/StockManagement.jsx
import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { Plus, Trash2, Edit, Package, IndianRupee, Box, Loader } from 'lucide-react';
import axios from '../config/axios';
import './StockManagement.css';

const StockManagement = () => {
  const { stock, addItem, updateItem, deleteItem, setStock } = useStock();
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    variants: [{ variant_name: '', stock_value: '', price: '', quantity: '' }]
  });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false); // New state for save button loading
  const [error, setError] = useState('');

  // API base URL
  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/stock`;

  // Fetch stock from API on component mount
  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/allStocks`);
      
      // Transform the API response to match your application's data structure
      const fetchedStock = response.data.data.data.map(item => ({
        id: item.id || item._id,
        name: item.name,
        description: item.description,
        variants: item.variants.map(variant => ({
          variant_id: variant.id,
          variant_name: variant.variant_name,
          price: variant.price,
          stock_value: variant.stock_value,
          quantity: variant.quantity,
          name: variant.variant_name
        }))
      }));
      
      // Update the stock context with fetched data
      setStock(fetchedStock);
      
    } catch (err) {
      setError('Failed to fetch stock data');
      console.error('Error fetching stock:', err);
    } finally {
      setLoading(false);
    }
  };

  const addVariant = () => {
    setNewItem(prev => ({
      ...prev,
      variants: [...prev.variants, { variant_name: '', stock_value: '', price: '', quantity: '' }]
    }));
  };

  const updateVariant = (index, field, value) => {
    const updatedVariants = [...newItem.variants];
    updatedVariants[index][field] = value;
    setNewItem(prev => ({ ...prev, variants: updatedVariants }));
  };

  const removeVariant = (index) => {
    if (newItem.variants.length > 1) {
      const updatedVariants = newItem.variants.filter((_, i) => i !== index);
      setNewItem(prev => ({ ...prev, variants: updatedVariants }));
    }
  };

  // Edit variant functions
  const updateEditVariant = (index, field, value) => {
    const updatedVariants = [...editForm.variants];
    updatedVariants[index][field] = value;
    setEditForm(prev => ({ ...prev, variants: updatedVariants }));
  };

  const addEditVariant = () => {
    setEditForm(prev => ({
      ...prev,
      variants: [...prev.variants, { variant_name: '', stock_value: '', price: '', quantity: '' }]
    }));
  };

  const removeEditVariant = (index) => {
    if (editForm.variants.length > 1) {
      const updatedVariants = editForm.variants.filter((_, i) => i !== index);
      setEditForm(prev => ({ ...prev, variants: updatedVariants }));
    }
  };

  const handleSaveItem = async () => {
    if (!newItem.name.trim()) {
      alert('Please enter item name');
      return;
    }

    // Validate variants
    for (const variant of newItem.variants) {
      if (!variant.variant_name.trim()) {
        alert('Please enter variant name for all variants');
        return;
      }
      if (!variant.stock_value || variant.stock_value <= 0) {
        alert('Please enter valid stock value for all variants');
        return;
      }
      if (!variant.price || variant.price <= 0) {
        alert('Please enter valid price for all variants');
        return;
      }
      if (!variant.quantity || variant.quantity < 0) {
        alert('Please enter valid quantity for all variants');
        return;
      }
    }

    try {
      setSaving(true); // Start loading
      const itemToSave = {
        name: newItem.name.trim(),
        description: newItem.description.trim(),
        variants: newItem.variants.map(variant => ({
          variant_name: variant.variant_name.trim(),
          stock_value: parseFloat(variant.stock_value) || 0,
          price: parseFloat(variant.price),
          quantity: parseInt(variant.quantity)
        }))
      };

      // Use context method which handles API call and state update
      await addItem(itemToSave);
      
      // Reset form
      setNewItem({
        name: '',
        description: '',
        variants: [{ variant_name: '', stock_value: '', price: '', quantity: '' }]
      });
      
      alert('Item added successfully!');
    } catch (err) {
      // Error is already handled in context
      console.error('Error adding item:', err);
    } finally {
      setSaving(false); // Stop loading regardless of success or error
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      await deleteItem(itemId);
      alert('Item deleted successfully!');
    } catch (err) {
      console.error('Error deleting item:', err);
    }
  };

  // Handle edit item
  const handleEditItem = (item) => {
    setEditingItem(item);
    setEditForm({
      id: item.id,
      name: item.name,
      description: item.description,
      variants: item.variants.map(variant => ({
        variant_id: variant.variant_id,
        variant_name: variant.variant_name,
        stock_value: variant.stock_value,
        price: variant.price,
        quantity: variant.quantity
      }))
    });
  };

  const handleSaveEdit = async () => {
    if (!editForm.name.trim()) {
      alert('Please enter item name');
      return;
    }

    // Validate variants
    for (const variant of editForm.variants) {
      if (!variant.variant_name.trim()) {
        alert('Please enter variant name for all variants');
        return;
      }
      if (!variant.price || variant.price <= 0) {
        alert('Please enter valid price for all variants');
        return;
      }
      if (!variant.quantity || variant.quantity < 0) {
        alert('Please enter valid quantity for all variants');
        return;
      }
    }

    try {
      setSaving(true); // Start loading for edit save
      const itemToUpdate = {
        name: editForm.name.trim(),
        description: editForm.description,
        variants: editForm.variants.map(variant => ({
          variant_id: variant.variant_id,
          variant_name: variant.variant_name.trim(),
          stock_value: parseFloat(variant.stock_value) || 0,
          price: parseFloat(variant.price),
          quantity: parseInt(variant.quantity)
        }))
      };

      await updateItem(editForm.id, itemToUpdate);
      
      setEditingItem(null);
      setEditForm(null);
      alert('Item updated successfully!');
    } catch (err) {
      console.error('Error updating item:', err);
    } finally {
      setSaving(false); // Stop loading
    }
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setEditForm(null);
  };

  // Calculate stock status
  const getStockStatus = (quantity) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= 10) return 'low-stock';
    if (quantity <= 50) return 'medium-stock';
    return 'high-stock';
  };

  const getStockStatusText = (quantity) => {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= 10) return 'Low Stock';
    if (quantity <= 50) return 'Medium Stock';
    return 'High Stock';
  };

  return (
    <div className="stock-management">
      <div className="stock-header">
        <div className="header-content">
          <div className="header-icon">
            <Package className="icon" />
          </div>
          <div className="header-text">
            <h1 className="stock-title">Stock Management</h1>
            <p className="stock-subtitle">Manage your ice cream inventory and variants</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading && (
        <div className="loading-message">
          <div className="loading-spinner"></div>
          Loading stock data...
        </div>
      )}

      <div className="stock-grid">
        {/* Add New Item Section */}
        <div className="stock-form-section">
          <div className="section-header">
            <h2 className="section-title">
              <Plus className="section-icon" />
              Add New Item
            </h2>
            <p className="section-description">Create new ice cream items with multiple variants</p>
          </div>
          
          <div className="form-content">
            <div className="form-group">
              <label className="form-label">
                Item Name *
              </label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                className="form-input"
                placeholder="e.g., Chocolate, Vanilla, Strawberry"
                disabled={saving || loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Description
              </label>
              <textarea
                value={newItem.description}
                onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                className="form-textarea"
                placeholder="e.g., Creamy vanilla flavor with natural ingredients"
                disabled={saving || loading}
                rows="3"
              />
            </div>

            <div className="form-group">
              <div className="variants-header">
                <label className="form-label">
                  Variants *
                </label>
                <button
                  type="button"
                  onClick={addVariant}
                  className="add-variant-btn"
                  disabled={saving || loading}
                >
                  <Plus className="btn-icon" />
                  <span>Add Variant</span>
                </button>
              </div>

              <div className="variants-list">
                {newItem.variants.map((variant, index) => (
                  <div key={index} className="variant-card">
                    <div className="variant-header">
                      <h4 className="variant-title">Variant {index + 1}</h4>
                      {newItem.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="remove-variant-btn"
                          disabled={saving || loading}
                        >
                          <Trash2 className="btn-icon" />
                        </button>
                      )}
                    </div>
                    <div className="variant-fields">
                      <div className="variant-field">
                        <label>Variant Name *</label>
                        <input
                          type="text"
                          placeholder="e.g., 500ml, 1L, Family Pack"
                          value={variant.variant_name}
                          onChange={(e) => updateVariant(index, 'variant_name', e.target.value)}
                          className="variant-input"
                          disabled={saving || loading}
                        />
                      </div>
                      <div className="variant-field">
                        <label>Stock Value (₹) *</label>
                        <input
                          type="number"
                          placeholder="0.00"
                          value={variant.stock_value}
                          onChange={(e) => updateVariant(index, 'stock_value', e.target.value)}
                          className="variant-input"
                          min="0"
                          step="0.01"
                          disabled={saving || loading}
                        />
                      </div>
                      <div className="variant-field">
                        <label>Selling Price (₹) *</label>
                        <input
                          type="number"
                          placeholder="0.00"
                          value={variant.price}
                          onChange={(e) => updateVariant(index, 'price', e.target.value)}
                          className="variant-input"
                          min="0"
                          step="0.01"
                          disabled={saving || loading}
                        />
                      </div>
                      <div className="variant-field">
                        <label>Quantity *</label>
                        <input
                          type="number"
                          placeholder="0"
                          value={variant.quantity}
                          onChange={(e) => updateVariant(index, 'quantity', e.target.value)}
                          className="variant-input"
                          min="0"
                          disabled={saving || loading}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveItem}
              className="save-btn primary-btn"
              disabled={saving || loading}
            >
              {saving ? (
                <>
                  <Loader className="btn-loader" />
                  Adding to Stock...
                </>
              ) : (
                'Add Item to Stock'
              )}
            </button>
          </div>
        </div>

        {/* Current Stock List */}
        <div className="stock-list-section">
          <div className="section-header">
            <h2 className="section-title">
              <Package className="section-icon" />
              Current Stock
            </h2>
            <p className="section-description">
              {stock.length} items in inventory • {
                stock.reduce((total, item) => 
                  total + item.variants.reduce((sum, variant) => sum + variant.quantity, 0), 0
                )
              } total units
            </p>
          </div>
          
          <div className="stock-list">
            {stock.length === 0 ? (
              <div className="empty-state">
                <Box className="empty-icon" />
                <h3>No Items in Stock</h3>
                <p>Add your first ice cream item to get started</p>
              </div>
            ) : (
              stock.map((item) => (
                <div key={item.id} className="stock-item-card">
                  <div className="stock-item-header">
                    <div className="item-info">
                      <h3 className="item-name">{item.name}</h3>
                      {item.description && (
                        <p className="item-description">{item.description}</p>
                      )}
                    </div>
                    <div className="item-actions">
                      <button
                        onClick={() => handleEditItem(item)}
                        className="action-btn edit-btn"
                        disabled={saving || loading}
                        title="Edit Item"
                      >
                        <Edit className="btn-icon" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="action-btn delete-btn"
                        disabled={saving || loading}
                        title="Delete Item"
                      >
                        <Trash2 className="btn-icon" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="variants-container">
                    {item.variants && item.variants.map((variant, index) => (
                      <div key={index} className="variant-item">
                        <div className="variant-main-info">
                          <span className="variant-name">{variant.variant_name}</span>
                          <div className={`stock-status ${getStockStatus(variant.quantity)}`}>
                            {getStockStatusText(variant.quantity)}
                          </div>
                        </div>
                        <div className="variant-details">
                          <div className="price-info">
                            <div className="price-item">
                              <IndianRupee className="price-icon" />
                              <span className="price-label">Stock Value:</span>
                              <span className="price-value">₹{variant.stock_value}</span>
                            </div>
                            <div className="price-item">
                              <IndianRupee className="price-icon selling" />
                              <span className="price-label">Selling Price:</span>
                              <span className="price-value selling">₹{variant.price}</span>
                            </div>
                          </div>
                          <div className="quantity-info">
                            <span className="quantity-label">Available:</span>
                            <span className="quantity-value">{variant.quantity} units</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Edit Item Modal */}
      {editingItem && editForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Item</h2>
              <button onClick={cancelEdit} className="close-btn">
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-content">
                <div className="form-group">
                  <label className="form-label">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="form-input"
                    placeholder="e.g., Chocolate, Vanilla, Strawberry"
                    disabled={saving}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Description
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                    className="form-textarea"
                    placeholder="e.g., Creamy vanilla flavor with natural ingredients"
                    rows="3"
                    disabled={saving}
                  />
                </div>

                <div className="form-group">
                  <div className="variants-header">
                    <label className="form-label">
                      Variants *
                    </label>
                    <button
                      type="button"
                      onClick={addEditVariant}
                      className="add-variant-btn"
                      disabled={saving}
                    >
                      <Plus className="btn-icon" />
                      <span>Add Variant</span>
                    </button>
                  </div>

                  <div className="variants-list">
                    {editForm.variants.map((variant, index) => (
                      <div key={index} className="variant-card">
                        <div className="variant-header">
                          <h4 className="variant-title">Variant {index + 1}</h4>
                          {editForm.variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeEditVariant(index)}
                              className="remove-variant-btn"
                              disabled={saving}
                            >
                              <Trash2 className="btn-icon" />
                            </button>
                          )}
                        </div>
                        <div className="variant-fields">
                          <div className="variant-field">
                            <label>Variant Name *</label>
                            <input
                              type="text"
                              placeholder="e.g., 500ml, 1L, Family Pack"
                              value={variant.variant_name}
                              onChange={(e) => updateEditVariant(index, 'variant_name', e.target.value)}
                              className="variant-input"
                              disabled={saving}
                            />
                          </div>
                          <div className="variant-field">
                            <label>Stock Value (₹) *</label>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={variant.stock_value}
                              onChange={(e) => updateEditVariant(index, 'stock_value', e.target.value)}
                              className="variant-input"
                              min="0"
                              step="0.01"
                              disabled={saving}
                            />
                          </div>
                          <div className="variant-field">
                            <label>Selling Price (₹) *</label>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={variant.price}
                              onChange={(e) => updateEditVariant(index, 'price', e.target.value)}
                              className="variant-input"
                              min="0"
                              step="0.01"
                              disabled={saving}
                            />
                          </div>
                          <div className="variant-field">
                            <label>Quantity *</label>
                            <input
                              type="number"
                              placeholder="0"
                              value={variant.quantity}
                              onChange={(e) => updateEditVariant(index, 'quantity', e.target.value)}
                              className="variant-input"
                              min="0"
                              disabled={saving}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={cancelEdit} className="cancel-btn" disabled={saving}>
                Cancel
              </button>
              <button onClick={handleSaveEdit} className="save-btn primary-btn" disabled={saving}>
                {saving ? (
                  <>
                    <Loader className="btn-loader" />
                    Saving Changes...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockManagement;