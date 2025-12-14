import React, { useState, useEffect } from "react";
import { sweetsAPI } from "../lib/api";
import { Sweet } from "../components/SweetCard";
import { Plus, Trash2 } from "lucide-react";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Modal from "../components/UI/Modal";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ToastContainer, { ToastMessage } from "../components/UI/Toast";

const AdminPanel: React.FC = () => {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSweet, setSelectedSweet] = useState<Sweet | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [newSweet, setNewSweet] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
  });

  const [editSweet, setEditSweet] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
  });

  useEffect(() => {
    loadSweets();
  }, []);

  const loadSweets = async () => {
    try {
      const response = await sweetsAPI.getAll();
      setSweets(response.data);
    } catch (error) {
      console.error("Failed to load sweets:", error);
      addToast("error", "Failed to load sweets");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSweet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sweetsAPI.create({
        name: newSweet.name,
        category: newSweet.category,
        price: parseFloat(newSweet.price),
        quantity: parseInt(newSweet.quantity),
      });
      addToast("success", "Sweet added successfully");
      setNewSweet({ name: "", category: "", price: "", quantity: "" });
      setIsAddModalOpen(false);
      loadSweets();
    } catch (error) {
      addToast("error", "Failed to add sweet");
    }
  };

  const handleDeleteSweet = async () => {
    if (!selectedSweet) return;

    try {
      await sweetsAPI.delete(selectedSweet.id);
      addToast("success", "Sweet deleted successfully");
      setIsDeleteModalOpen(false);
      setSelectedSweet(null);
      loadSweets();
    } catch (error) {
      addToast("error", "Failed to delete sweet");
    }
  };

  const handleEditOpen = (sweet: Sweet) => {
    setSelectedSweet(sweet);
    setEditSweet({
      name: sweet.name,
      category: sweet.category,
      price: sweet.price.toString(),
      quantity: sweet.quantity.toString(),
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSweet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSweet) return;

    try {
      await sweetsAPI.update(selectedSweet.id, {
        name: editSweet.name,
        category: editSweet.category,
        price: parseFloat(editSweet.price),
        quantity: parseInt(editSweet.quantity),
      });
      addToast("success", "Sweet updated successfully");
      setIsEditModalOpen(false);
      setSelectedSweet(null);
      loadSweets();
    } catch (error) {
      addToast("error", "Failed to update sweet");
    }
  };

  const addToast = (
    type: "success" | "error" | "warning",
    title: string,
    description?: string
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, title, description }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const totalValue = sweets.reduce(
    (sum, sweet) => sum + sweet.price * sweet.quantity,
    0
  );
  const totalItems = sweets.reduce((sum, sweet) => sum + sweet.quantity, 0);
  const lowStock = sweets.filter((sweet) => sweet.quantity < 10);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display font-bold text-text">
            Admin Dashboard
          </h1>
          <p className="text-textSecondary mt-2">Manage your sweet inventory</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Sweet
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <h3 className="text-textSecondary text-sm font-medium mb-2">
            Total Sweets
          </h3>
          <p className="text-3xl font-bold text-primary-400">{sweets.length}</p>
        </div>
        <div className="card text-center">
          <h3 className="text-textSecondary text-sm font-medium mb-2">
            Total Items
          </h3>
          <p className="text-3xl font-bold text-accent-400">{totalItems}</p>
        </div>
        <div className="card text-center">
          <h3 className="text-textSecondary text-sm font-medium mb-2">
            Total Value
          </h3>
          <p className="text-3xl font-bold text-secondary-400">
            ₹{totalValue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Low Stock Warning */}
      {lowStock.length > 0 && (
        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
          <h3 className="text-warning font-semibold mb-2">Low Stock Alert</h3>
          <p className="text-textSecondary text-sm">
            {lowStock.length} item(s) have less than 10 units in stock
          </p>
        </div>
      )}

      {/* Sweets Table */}
      <div className="card">
        <h2 className="text-xl font-semibold text-text mb-6">All Sweets</h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-textSecondary font-medium">
                  Name
                </th>
                <th className="text-left py-3 px-4 text-textSecondary font-medium">
                  Category
                </th>
                <th className="text-left py-3 px-4 text-textSecondary font-medium">
                  Price
                </th>
                <th className="text-left py-3 px-4 text-textSecondary font-medium">
                  Stock
                </th>
                <th className="text-left py-3 px-4 text-textSecondary font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {sweets.map((sweet) => (
                <tr
                  key={sweet.id}
                  className="border-b border-border/50 hover:bg-surfaceLight/50"
                >
                  <td className="py-3 px-4 text-text font-medium">
                    {sweet.name}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-500/20 text-primary-300">
                      {sweet.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-text">
                    ₹{sweet.price.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={
                        sweet.quantity < 10
                          ? "text-warning font-medium"
                          : "text-text"
                      }
                    >
                      {sweet.quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleEditOpen(sweet)}
                        className="text-primary-400 hover:text-primary-300 transition-colors"
                        title="Edit sweet"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => {
                          setSelectedSweet(sweet);
                          setIsDeleteModalOpen(true);
                        }}
                        className="text-error hover:text-error/70 transition-colors"
                        title="Delete sweet"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sweets.length === 0 && (
          <div className="text-center py-12">
            <p className="text-textSecondary">
              No sweets found. Add your first sweet!
            </p>
          </div>
        )}
      </div>

      {/* Add Sweet Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Sweet"
      >
        <form onSubmit={handleAddSweet} className="space-y-4">
          <Input
            label="Name"
            value={newSweet.name}
            onChange={(e) => setNewSweet({ ...newSweet, name: e.target.value })}
            required
            placeholder="Enter sweet name"
          />
          <Input
            label="Category"
            value={newSweet.category}
            onChange={(e) =>
              setNewSweet({ ...newSweet, category: e.target.value })
            }
            required
            placeholder="e.g., Chocolate, Candy, Pastry"
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            value={newSweet.price}
            onChange={(e) =>
              setNewSweet({ ...newSweet, price: e.target.value })
            }
            required
            placeholder="0.00"
          />
          <Input
            label="Initial Quantity"
            type="number"
            value={newSweet.quantity}
            onChange={(e) =>
              setNewSweet({ ...newSweet, quantity: e.target.value })
            }
            required
            placeholder="0"
          />
          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">
              Add Sweet
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Sweet Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Sweet"
      >
        <form onSubmit={handleUpdateSweet} className="space-y-4">
          <Input
            label="Name"
            value={editSweet.name}
            onChange={(e) =>
              setEditSweet({ ...editSweet, name: e.target.value })
            }
            required
            placeholder="Enter sweet name"
          />
          <Input
            label="Category"
            value={editSweet.category}
            onChange={(e) =>
              setEditSweet({ ...editSweet, category: e.target.value })
            }
            required
            placeholder="e.g., Chocolate, Candy, Pastry"
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            value={editSweet.price}
            onChange={(e) =>
              setEditSweet({ ...editSweet, price: e.target.value })
            }
            required
            placeholder="0.00"
          />
          <Input
            label="Quantity"
            type="number"
            value={editSweet.quantity}
            onChange={(e) =>
              setEditSweet({ ...editSweet, quantity: e.target.value })
            }
            required
            placeholder="0"
          />
          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">
              Update Sweet
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Sweet"
      >
        <div className="space-y-4">
          <p className="text-text">
            Are you sure you want to delete "{selectedSweet?.name}"? This action
            cannot be undone.
          </p>
          <div className="flex space-x-3">
            <Button
              variant="accent"
              onClick={handleDeleteSweet}
              className="flex-1"
            >
              Delete
            </Button>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default AdminPanel;
