// src/pages/Billing.jsx
import React, { useState, useEffect } from 'react';
import { useStock } from '../context/StockContext';
import { useBills } from '../context/BillContext';
import { Plus, Minus, Trash2 } from 'lucide-react';
import './Billing.css';

const Billing = () => {
  const { stock, refreshStock } = useStock(); // Remove updateVariantStock
  const { addBill } = useBills();
  
  const [selectedItem, setSelectedItem] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState('');
  const [discountType, setDiscountType] = useState('fixed');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedItemData = stock.find(item => item.id === selectedItem);
  const variants = selectedItemData?.variants || [];
  const selectedVariantData = variants.find(v => v.name === selectedVariant);

  useEffect(() => {
    if (selectedItemData && variants.length > 0) {
      setSelectedVariant(variants[0].name);
    }
  }, [selectedItemData]);

  const addToBill = () => {
    if (!selectedItemData || !selectedVariantData) {
      alert('Please select an item and variant');
      return;
    }

    if (quantity > selectedVariantData.quantity) {
      alert(`Only ${selectedVariantData.quantity} items available in stock`);
      return;
    }

    const existingItem = cart.find(item => 
      item.itemId === selectedItem && item.variantName === selectedVariant
    );

    if (existingItem) {
      setCart(cart.map(item =>
        item.itemId === selectedItem && item.variantName === selectedVariant
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      const newItem = {
        itemId: selectedItem,
        variantId: selectedVariantData.variant_id || selectedVariantData.id,
        itemName: selectedItemData.name,
        variantName: selectedVariant,
        price: selectedVariantData.price,
        quantity: quantity
      };
    
      setCart([...cart, newItem]);
    }

    // Reset form
    setQuantity(1);
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    
    const item = cart[index];
    const stockItem = stock.find(s => s.id === item.itemId);
    const variant = stockItem?.variants.find(v => v.name === item.variantName);
    
    if (variant && newQuantity > variant.quantity) {
      alert(`Only ${variant.quantity} items available in stock`);
      return;
    }

    setCart(cart.map((item, i) => 
      i === index ? { ...item, quantity: newQuantity } : item
    ));
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discountAmount = 0;
    
    if (discount) {
      if (discountType === 'fixed') {
        discountAmount = parseFloat(discount);
      } else {
        discountAmount = subtotal * (parseFloat(discount) / 100);
      }
    }

    return {
      subtotal,
      discount: Math.min(discountAmount, subtotal),
      total: Math.max(0, subtotal - discountAmount)
    };
  };

  const { subtotal, discount: discountAmount, total } = calculateTotal();

  const generateBill = async () => {
    if (cart.length === 0) {
      alert('Please add items to the bill');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Prepare bill data - backend will handle stock updates
      const billData = {
        items: [...cart],
        subtotal,
        discount: discountAmount,
        totalAmount: total,
        discountApplied: discount ? {
          value: parseFloat(discount),
          type: discountType
        } : null
      };

      // This will call the backend API via BillContext
      // Backend will automatically update the stock
      const savedBill = await addBill(billData);
      console.log(savedBill)
      // Refresh stock data to get updated quantities from backend
      await refreshStock();
      
      alert(`Bill generated successfully! Bill Number: ${savedBill.bill_no}`);
      
      // Reset
      setCart([]);
      setDiscount('');
      setSelectedItem('');
      setSelectedVariant('');

    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to generate bill';
      setError(errorMessage);
      alert(`Error: ${errorMessage}`);
      console.error('Error generating bill:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="billing-container">
      <div className="billing-header">
        <h1 className="billing-title">Billing</h1>
        <p className="billing-subtitle">Create new bills and invoices</p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="billing-grid">
        {/* Left Section - Add to Bill */}
        <div className="billing-section">
          <h2 className="section-title">Add to Bill</h2>
          
          <div className="form-container">
            <div className="form-group">
              <label className="form-label">
                Select Item
              </label>
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="form-select"
                disabled={loading}
              >
                <option value="">Select an item</option>
                {stock.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedItemData && (
              <div className="form-group">
                <label className="form-label">
                  Select Variant
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                  className="form-select"
                  disabled={loading}
                >
                  {variants.map(variant => (
                    <option 
                      key={variant.name} 
                      value={variant.name}
                      disabled={variant.quantity === 0}
                    >
                      {variant.name} - ₹{variant.price} ({variant.quantity} available)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedVariantData && (
              <div className="form-group">
                <label className="form-label">
                  Quantity (Max: {selectedVariantData.quantity})
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedVariantData.quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="form-input"
                  disabled={loading}
                />
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  Discount Type
                </label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  className="form-select"
                  disabled={loading}
                >
                  <option value="fixed">Fixed (₹)</option>
                  {/* <option value="percentage">Percentage (%)</option> */}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  Discount {discountType === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="form-input"
                  placeholder={discountType === 'percentage' ? '0-100' : '0'}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              onClick={addToBill}
              disabled={!selectedItem || !selectedVariant || loading}
              className="add-to-bill-btn"
            >
              Add to Bill
            </button>
          </div>
        </div>

        {/* Right Section - Bill Preview */}
        <div className="billing-section">
          <h2 className="section-title">Bill Preview</h2>
          
          {cart.length === 0 ? (
            <p className="empty-cart-message">No items added to bill</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item, index) => (
                  <div key={index} className="cart-item">
                    <div className="item-info">
                      <h4 className="item-name">{item.itemName} - {item.variantName}</h4>
                      <p className="item-details">₹{item.price} × {item.quantity}</p>
                    </div>
                    
                    <div className="item-controls">
                      <div className="quantity-controls">
                        <button
                          onClick={() => updateQuantity(index, item.quantity - 1)}
                          className="quantity-btn"
                          disabled={loading}
                        >
                          <Minus className="icon-sm" />
                        </button>
                        <span className="quantity-display">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(index, item.quantity + 1)}
                          className="quantity-btn"
                          disabled={loading}
                        >
                          <Plus className="icon-sm" />
                        </button>
                      </div>
                      
                      <span className="item-total">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                      
                      <button
                        onClick={() => removeFromCart(index)}
                        className="remove-btn"
                        disabled={loading}
                      >
                        <Trash2 className="icon-sm" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bill-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                
                {discountAmount > 0 && (
                  <div className="summary-row discount-row">
                    <span>Discount:</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="summary-row total-row">
                  <span>Total:</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={generateBill}
                className="generate-bill-btn"
                disabled={loading}
              >
                {loading ? 'Generating Bill...' : 'Generate Bill'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Billing;