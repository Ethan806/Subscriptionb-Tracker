import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./HomeModule.css";

function SubscriptionHome({ onLogout }) {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [totalMonthly, setTotalMonthly] = useState(0);
  const [totalYearly, setTotalYearly] = useState(0);
  const [activeSubscriptions, setActiveSubscriptions] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newSub, setNewSub] = useState({
    serviceName: "",
    category: "Entertainment",
    amount: "",
    billingCycle: "Monthly",
    renewalDate: "",
    notes: "",
    active: true,
  });

  const [editSub, setEditSub] = useState({
    id: "",
    serviceName: "",
    category: "Entertainment",
    amount: "",
    billingCycle: "Monthly",
    renewalDate: "",
    notes: "",
    active: true,
  });

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("subscriptionToken");
      const response = await fetch("http://localhost:8080/subscription", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch subscriptions");
      }

      const data = await response.json();
      setSubscriptions(data);
      calculateTotals(data);
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
      setError("Could not load subscriptions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = (subs) => {
    let monthly = 0;
    let yearly = 0;
    let active = 0;

    subs.forEach((sub) => {
      if (sub.active) {
        active++;
        if (sub.billingCycle === "Monthly") {
          monthly += parseFloat(sub.amount);
        } else {
          yearly += parseFloat(sub.amount);
        }
      }
    });

    setTotalMonthly(monthly);
    setTotalYearly(yearly);
    setActiveSubscriptions(active);
  };

  const handleAddSubscription = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("subscriptionToken");
      const response = await fetch("http://localhost:8080/subscription", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newSub,
          amount: parseFloat(newSub.amount),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add subscription");
      }

      await fetchSubscriptions();
      setShowAddModal(false);
      setNewSub({
        serviceName: "",
        category: "Entertainment",
        amount: "",
        billingCycle: "Monthly",
        renewalDate: "",
        notes: "",
        active: true,
      });
    } catch (err) {
      console.error("Error adding subscription:", err);
      setError("Could not add subscription. Please try again.");
    }
  };

  const handleEditSubscription = (subscription) => {
    setEditingSubscription(subscription);
    setEditSub({
      id: subscription.id,
      serviceName: subscription.serviceName,
      category: subscription.category,
      amount: subscription.amount.toString(),
      billingCycle: subscription.billingCycle,
      renewalDate: subscription.renewalDate,
      notes: subscription.notes || "",
      active: subscription.active,
    });
    setShowEditModal(true);
  };

  const handleUpdateSubscription = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("subscriptionToken");
      const response = await fetch(
        `http://localhost:8080/subscription/${editSub.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...editSub,
            amount: parseFloat(editSub.amount),
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to update subscription");
      }

      await fetchSubscriptions();
      setShowEditModal(false);
      setEditingSubscription(null);
      setEditSub({
        id: "",
        serviceName: "",
        category: "Entertainment",
        amount: "",
        billingCycle: "Monthly",
        renewalDate: "",
        notes: "",
        active: true,
      });
    } catch (err) {
      console.error("Error updating subscription:", err);
      setError("Could not update subscription. Please try again.");
    }
  };

  const handleDeleteSubscription = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subscription?")) {
      return;
    }

    try {
      const token = localStorage.getItem("subscriptionToken");
      const response = await fetch(`http://localhost:8080/subscription/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete subscription");
      }

      await fetchSubscriptions();
    } catch (err) {
      console.error("Error deleting subscription:", err);
      setError("Could not delete subscription. Please try again.");
    }
  };

  const handleToggleStatus = async (id, currentActive) => {
    const newActive = !currentActive;

    try {
      const token = localStorage.getItem("subscriptionToken");
      const subscription = subscriptions.find((sub) => sub.id === id);

      const response = await fetch(`http://localhost:8080/subscription/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...subscription,
          active: newActive,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update subscription");
      }

      await fetchSubscriptions();
    } catch (err) {
      console.error("Error updating subscription:", err);
      setError("Could not update subscription. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getCategoryEmoji = (category) => {
    const emojis = {
      Entertainment: "🎬",
      Music: "🎵",
      Software: "💻",
      Gaming: "🎮",
      Fitness: "💪",
      Food: "🍕",
      Shopping: "🛍️",
      Insurance: "🛡️",
      Other: "📦",
    };
    return emojis[category] || "📦";
  };

  const getStatusBadge = (active) => {
    return active ? "badge-active" : "badge-paused";
  };

  const handleLogout = () => {
    localStorage.removeItem("subscriptionToken");
    localStorage.removeItem("subscriptionEmail");
    navigate("/");
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <div className="header-left">
            <h1>💳 SubTracker</h1>
            <span className="user-email">
              {localStorage.getItem("subscriptionEmail")}
            </span>
          </div>
          <div className="header-right">
            <button className="btn-add" onClick={() => setShowAddModal(true)}>
              ➕ Add Subscription
            </button>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>Active Subscriptions</h3>
            <p className="stat-number">{activeSubscriptions}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>Monthly Cost</h3>
            <p className="stat-number">${totalMonthly.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>Yearly Cost</h3>
            <p className="stat-number">${totalYearly.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💳</div>
          <div className="stat-info">
            <h3>Total Spent</h3>
            <p className="stat-number">
              ${(totalMonthly * 12 + totalYearly).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="subscriptions-section">
        <h2>Your Subscriptions</h2>

        {loading ? (
          <div className="loading-state">Loading your subscriptions...</div>
        ) : subscriptions.length === 0 ? (
          <div className="empty-state">
            <p>📭 No subscriptions yet</p>
            <p className="empty-subtext">
              Click "Add Subscription" to start tracking!
            </p>
          </div>
        ) : (
          <div className="subscriptions-grid">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="subscription-card">
                <div className="card-header">
                  <div className="card-icon">
                    {getCategoryEmoji(sub.category)}
                  </div>
                  <div className="card-title">
                    <h3>{sub.serviceName}</h3>
                    <span className="category-tag">{sub.category}</span>
                  </div>
                  <span
                    className={`status-badge ${getStatusBadge(sub.active)}`}
                  >
                    {sub.active ? "Active" : "Paused"}
                  </span>
                </div>

                <div className="card-details">
                  <div className="detail-item">
                    <span className="detail-label">Cost</span>
                    <span className="detail-value">
                      ${parseFloat(sub.amount).toFixed(2)}
                      <small>/{sub.billingCycle}</small>
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Next Billing</span>
                    <span className="detail-value">
                      {formatDate(sub.renewalDate)}
                    </span>
                  </div>
                  {sub.notes && (
                    <div className="detail-item">
                      <span className="detail-label">Notes</span>
                      <span className="detail-value">{sub.notes}</span>
                    </div>
                  )}
                </div>

                <div className="card-actions">
                  <button
                    className={`btn-status ${sub.active ? "btn-pause" : "btn-resume"}`}
                    onClick={() => handleToggleStatus(sub.id, sub.active)}
                  >
                    {sub.active ? "⏸️ Pause" : "▶️ Resume"}
                  </button>
                  <button
                    className="btn-edit"
                    onClick={() => handleEditSubscription(sub)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteSubscription(sub.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Add New Subscription</h2>
              <button
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubscription}>
              <div className="form-group">
                <label>Service Name</label>
                <input
                  type="text"
                  placeholder="e.g., Netflix, Spotify"
                  value={newSub.serviceName}
                  onChange={(e) =>
                    setNewSub({ ...newSub, serviceName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newSub.category}
                    onChange={(e) =>
                      setNewSub({ ...newSub, category: e.target.value })
                    }
                  >
                    <option value="Entertainment">Entertainment</option>
                    <option value="Music">Music</option>
                    <option value="Software">Software</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Fitness">Fitness</option>
                    <option value="Food">Food</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="9.99"
                    value={newSub.amount}
                    onChange={(e) =>
                      setNewSub({ ...newSub, amount: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Billing Cycle</label>
                  <select
                    value={newSub.billingCycle}
                    onChange={(e) =>
                      setNewSub({ ...newSub, billingCycle: e.target.value })
                    }
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Renewal Date</label>
                  <input
                    type="date"
                    value={newSub.renewalDate}
                    onChange={(e) =>
                      setNewSub({ ...newSub, renewalDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="Add any notes about this subscription"
                  value={newSub.notes}
                  onChange={(e) =>
                    setNewSub({ ...newSub, notes: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={newSub.active ? "active" : "paused"}
                  onChange={(e) =>
                    setNewSub({
                      ...newSub,
                      active: e.target.value === "active",
                    })
                  }
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  💾 Save Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✏️ Edit Subscription</h2>
              <button
                className="modal-close"
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSubscription}>
              <div className="form-group">
                <label>Service Name</label>
                <input
                  type="text"
                  placeholder="e.g., Netflix, Spotify"
                  value={editSub.serviceName}
                  onChange={(e) =>
                    setEditSub({ ...editSub, serviceName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={editSub.category}
                    onChange={(e) =>
                      setEditSub({ ...editSub, category: e.target.value })
                    }
                  >
                    <option value="Entertainment">Entertainment</option>
                    <option value="Music">Music</option>
                    <option value="Software">Software</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Fitness">Fitness</option>
                    <option value="Food">Food</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="9.99"
                    value={editSub.amount}
                    onChange={(e) =>
                      setEditSub({ ...editSub, amount: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Billing Cycle</label>
                  <select
                    value={editSub.billingCycle}
                    onChange={(e) =>
                      setEditSub({ ...editSub, billingCycle: e.target.value })
                    }
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Renewal Date</label>
                  <input
                    type="date"
                    value={editSub.renewalDate}
                    onChange={(e) =>
                      setEditSub({ ...editSub, renewalDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="Add any notes about this subscription"
                  value={editSub.notes}
                  onChange={(e) =>
                    setEditSub({ ...editSub, notes: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={editSub.active ? "active" : "paused"}
                  onChange={(e) =>
                    setEditSub({
                      ...editSub,
                      active: e.target.value === "active",
                    })
                  }
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  💾 Update Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SubscriptionHome;
