import React, { useState } from 'react'
import { ShoppingCart, Package } from 'lucide-react'
import { formatPrice } from '../lib/utils'
import Button from './UI/Button'
import Modal from './UI/Modal'
import Input from './UI/Input'

export interface Sweet {
  id: string
  name: string
  category: string
  price: number
  quantity: number
}

interface SweetCardProps {
  sweet: Sweet
  onPurchase: (id: string) => void
  onUpdate?: (id: string, data: Partial<Sweet>) => void
  onDelete?: (id: string) => void
  onRestock?: (id: string, quantity: number) => void
  isAdmin?: boolean
}

const SweetCard: React.FC<SweetCardProps> = ({
  sweet,
  onPurchase,
  onUpdate,
  onDelete,
  onRestock,
  isAdmin = false,
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false)
  const [editForm, setEditForm] = useState({
    name: sweet.name,
    category: sweet.category,
    price: sweet.price.toString(),
    quantity: sweet.quantity.toString(),
  })
  const [restockQuantity, setRestockQuantity] = useState('10')

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate?.(sweet.id, {
      name: editForm.name,
      category: editForm.category,
      price: parseFloat(editForm.price),
      quantity: parseInt(editForm.quantity),
    })
    setIsEditModalOpen(false)
  }

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onRestock?.(sweet.id, parseInt(restockQuantity))
    setIsRestockModalOpen(false)
    setRestockQuantity('10')
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      chocolate: 'bg-amber-600',
      candy: 'bg-pink-500',
      pastry: 'bg-orange-500',
      dessert: 'bg-purple-500',
      fruit: 'bg-green-500',
    }
    return colors[category.toLowerCase()] || 'bg-primary-500'
  }

  return (
    <>
      <div className="card group hover:scale-105 transition-all duration-300">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-text mb-2 group-hover:text-primary-400 transition-colors">
              {sweet.name}
            </h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(sweet.category)} text-white`}>
              {sweet.category}
            </span>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-400">
              {formatPrice(sweet.price)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-textSecondary">
            <Package className="w-4 h-4" />
            <span className="text-sm">
              {sweet.quantity > 0 ? `${sweet.quantity} in stock` : 'Out of stock'}
            </span>
          </div>
          {sweet.quantity === 0 && (
            <span className="text-xs text-error font-medium">Sold Out</span>
          )}
        </div>

        <div className="flex space-x-2">
          <Button
            onClick={() => onPurchase(sweet.id)}
            disabled={sweet.quantity === 0}
            className="flex-1"
            size="sm"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Purchase
          </Button>

          {isAdmin && (
            <div className="flex space-x-2">
              <Button
                variant="secondary"
                onClick={() => setIsEditModalOpen(true)}
                size="sm"
              >
                Edit
              </Button>
              <Button
                variant="accent"
                onClick={() => setIsRestockModalOpen(true)}
                size="sm"
              >
                Restock
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Sweet"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />
          <Input
            label="Category"
            value={editForm.category}
            onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
            required
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            value={editForm.price}
            onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
            required
          />
          <Input
            label="Quantity"
            type="number"
            value={editForm.quantity}
            onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
            required
          />
          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">
              Save Changes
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

      {/* Restock Modal */}
      <Modal
        isOpen={isRestockModalOpen}
        onClose={() => setIsRestockModalOpen(false)}
        title="Restock Sweet"
      >
        <form onSubmit={handleRestockSubmit} className="space-y-4">
          <p className="text-textSecondary">
            Current stock: <span className="font-semibold text-text">{sweet.quantity}</span>
          </p>
          <Input
            label="Quantity to Add"
            type="number"
            value={restockQuantity}
            onChange={(e) => setRestockQuantity(e.target.value)}
            required
            min="1"
          />
          <div className="flex space-x-3">
            <Button type="submit" variant="accent" className="flex-1">
              Add to Stock
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsRestockModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default SweetCard
