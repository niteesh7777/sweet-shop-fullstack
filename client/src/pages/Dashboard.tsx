import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { sweetsAPI } from "../lib/api";
import { Sweet } from "../components/SweetCard";
import SweetCard from "../components/SweetCard";
import { Search, Filter, X } from "lucide-react";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Modal from "../components/UI/Modal";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ToastContainer, { ToastMessage } from "../components/UI/Toast";

const Dashboard: React.FC = () => {
  const { isAdmin } = useAuth();
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [filteredSweets, setFilteredSweets] = useState<Sweet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [selectedSweetForPurchase, setSelectedSweetForPurchase] =
    useState<Sweet | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState("1");

  const categories = Array.from(new Set(sweets.map((sweet) => sweet.category)));

  useEffect(() => {
    loadSweets();
  }, []);

  useEffect(() => {
    filterSweets();
  }, [sweets, searchTerm, selectedCategory, priceRange]);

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

  const filterSweets = () => {
    let filtered = sweets;

    if (searchTerm) {
      filtered = filtered.filter((sweet) =>
        sweet.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(
        (sweet) => sweet.category === selectedCategory
      );
    }

    if (priceRange.min) {
      filtered = filtered.filter(
        (sweet) => sweet.price >= parseFloat(priceRange.min)
      );
    }

    if (priceRange.max) {
      filtered = filtered.filter(
        (sweet) => sweet.price <= parseFloat(priceRange.max)
      );
    }

    setFilteredSweets(filtered);
  };

  const handlePurchaseClick = (sweet: Sweet) => {
    setSelectedSweetForPurchase(sweet);
    setPurchaseQuantity("1");
    setIsPurchaseModalOpen(true);
  };

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSweetForPurchase) return;

    try {
      const qty = parseInt(purchaseQuantity);
      if (qty <= 0 || qty > selectedSweetForPurchase.quantity) {
        addToast("error", "Invalid quantity");
        return;
      }
      await sweetsAPI.purchase(selectedSweetForPurchase.id, qty);
      addToast("success", "Purchase successful!");
      setIsPurchaseModalOpen(false);
      setSelectedSweetForPurchase(null);
      setPurchaseQuantity("1");
      loadSweets();
    } catch (error) {
      addToast("error", "Purchase failed");
    }
  };

  const handlePurchase = (id: string) => {
    const sweet = sweets.find((s) => s.id === id);
    if (sweet) {
      handlePurchaseClick(sweet);
    }
  };

  const handleUpdate = async (id: string, data: Partial<Sweet>) => {
    try {
      await sweetsAPI.update(id, data);
      addToast("success", "Sweet updated successfully");
      loadSweets();
    } catch (error) {
      addToast("error", "Failed to update sweet");
    }
  };

  const handleRestock = async (id: string, quantity: number) => {
    try {
      await sweetsAPI.restock(id, quantity);
      addToast("success", "Stock updated successfully");
      loadSweets();
    } catch (error) {
      addToast("error", "Failed to restock");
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

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setPriceRange({ min: "", max: "" });
  };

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
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold text-text">
          Sweet Delights
        </h1>
        <p className="text-textSecondary text-lg">
          Discover and purchase our finest selection of sweets
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-surface/50 backdrop-blur-xs border border-border rounded-xl p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-textSecondary w-5 h-5" />
            <Input
              placeholder="Search sweets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Button
            variant="secondary"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>

          {(searchTerm ||
            selectedCategory ||
            priceRange.min ||
            priceRange.max) && (
            <Button variant="ghost" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
          )}
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
            <div>
              <label className="text-sm font-medium text-text mb-2 block">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field w-full"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-text mb-2 block">
                Min Price
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, min: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium text-text mb-2 block">
                Max Price
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="100.00"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, max: e.target.value })
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-textSecondary">
          Showing {filteredSweets.length} of {sweets.length} sweets
        </p>
      </div>

      {/* Sweets Grid */}
      {filteredSweets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSweets.map((sweet) => (
            <SweetCard
              key={sweet.id}
              sweet={sweet}
              onPurchase={handlePurchase}
              onUpdate={isAdmin ? handleUpdate : undefined}
              onRestock={isAdmin ? handleRestock : undefined}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-12 h-12 text-textSecondary" />
          </div>
          <h3 className="text-xl font-semibold text-text mb-2">
            No sweets found
          </h3>
          <p className="text-textSecondary">
            Try adjusting your search or filters
          </p>
        </div>
      )}

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Purchase Modal */}
      <Modal
        isOpen={isPurchaseModalOpen}
        onClose={() => setIsPurchaseModalOpen(false)}
        title="Purchase Sweet"
      >
        {selectedSweetForPurchase && (
          <form onSubmit={handlePurchaseSubmit} className="space-y-4">
            <div className="bg-surface/50 rounded-lg p-4 mb-4">
              <p className="text-text font-semibold mb-2">
                {selectedSweetForPurchase.name}
              </p>
              <p className="text-textSecondary text-sm mb-2">
                Category: {selectedSweetForPurchase.category}
              </p>
              <p className="text-textSecondary text-sm">
                Price: ₹{selectedSweetForPurchase.price.toFixed(2)} per unit
              </p>
              <p className="text-textSecondary text-sm mt-2">
                Available: {selectedSweetForPurchase.quantity} units
              </p>
            </div>
            <Input
              label="Quantity to Purchase"
              type="number"
              min="1"
              max={selectedSweetForPurchase.quantity}
              value={purchaseQuantity}
              onChange={(e) => setPurchaseQuantity(e.target.value)}
              required
              placeholder="Enter quantity"
            />
            <div className="flex space-x-3">
              <Button type="submit" className="flex-1">
                Confirm Purchase
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsPurchaseModalOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
