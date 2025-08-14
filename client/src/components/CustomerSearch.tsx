import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { Search, Plus, User, Building } from 'lucide-react';
import { searchCustomers, createCustomer, type Customer, type CreateCustomerRequest } from '@/api/customers';

interface CustomerSearchProps {
  onCustomerSelected: (customer: Customer) => void;
  placeholder?: string;
  required?: boolean;
}

const CustomerSearch: React.FC<CustomerSearchProps> = ({
  onCustomerSelected,
  placeholder = "Tìm kiếm hoặc tạo khách hàng...",
  required = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    clientType: 'individual',
    notes: ''
  });
  const [createLoading, setCreateLoading] = useState(false);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchTerm.length >= 2) {
      handleSearch();
    } else {
      setCustomers([]);
      setShowDropdown(false);
    }
  }, [searchTerm]);

  const handleSearch = async () => {
    try {
      setLoading(true);
      console.log('[CUSTOMER_SEARCH] Starting search for term:', searchTerm);
      
      const response = await searchCustomers(searchTerm);
      console.log('[CUSTOMER_SEARCH] Search response:', response);
      
      if (response.success) {
        console.log('[CUSTOMER_SEARCH] Found customers:', response.customers);
        console.log('[CUSTOMER_SEARCH] Number of customers found:', response.customers.length);
        if (response.customers.length > 0) {
          console.log('[CUSTOMER_SEARCH] First customer details:', {
            _id: response.customers[0]._id,
            name: response.customers[0].name,
            email: response.customers[0].email
          });
        }
        setCustomers(response.customers);
        setShowDropdown(true);
      }
    } catch (error) {
      console.error('[CUSTOMER_SEARCH] Error searching customers:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Không thể tìm kiếm khách hàng"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSelect = (customer: Customer) => {
    console.log('[CUSTOMER_SEARCH] Customer selected:', customer);
    console.log('[CUSTOMER_SEARCH] Customer ID:', customer._id);
    console.log('[CUSTOMER_SEARCH] Customer name:', customer.name);
    console.log('[CUSTOMER_SEARCH] Customer email:', customer.email);
    console.log('[CUSTOMER_SEARCH] Customer object keys:', Object.keys(customer));

    setSelectedCustomer(customer);
    setSearchTerm(customer.name);
    setShowDropdown(false);

    console.log('[CUSTOMER_SEARCH] About to call onCustomerSelected callback with customer:', customer);
    onCustomerSelected(customer);
    console.log('[CUSTOMER_SEARCH] onCustomerSelected callback completed');
  };

  const handleCreateNew = () => {
    console.log('[CUSTOMER_SEARCH] Create new customer clicked');
    setNewCustomerData({
      name: searchTerm,
      email: '',
      phone: '',
      address: '',
      clientType: 'individual',
      notes: ''
    });
    setShowCreateModal(true);
    setShowDropdown(false);
  };

  const handleCreateCustomer = async () => {
    if (!newCustomerData.name.trim() || !newCustomerData.email.trim()) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng nhập tên và email khách hàng"
      });
      return;
    }

    try {
      setCreateLoading(true);
      console.log('[CUSTOMER_SEARCH] Creating new customer with data:', newCustomerData);
      const response = await createCustomer(newCustomerData);

      if (response.success) {
        console.log('[CUSTOMER_SEARCH] Customer created successfully:', response.customer);
        toast({
          title: "Thành công",
          description: response.message
        });

        console.log('[CUSTOMER_SEARCH] Calling handleCustomerSelect with new customer');
        handleCustomerSelect(response.customer);
        setShowCreateModal(false);
        setNewCustomerData({
          name: '',
          email: '',
          phone: '',
          address: '',
          clientType: 'individual',
          notes: ''
        });
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tạo khách hàng mới"
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    console.log('[CUSTOMER_SEARCH] Input changed to:', value);
    console.log('[CUSTOMER_SEARCH] Current selectedCustomer before change:', selectedCustomer);
    
    setSearchTerm(value);
    
    if (selectedCustomer && value !== selectedCustomer.name) {
      console.log('[CUSTOMER_SEARCH] Input differs from selected customer, clearing selection');
      console.log('[CUSTOMER_SEARCH] Previous selected customer:', selectedCustomer);
      setSelectedCustomer(null);
      console.log('[CUSTOMER_SEARCH] Calling onCustomerSelected with null');
      onCustomerSelected(null);
      console.log('[CUSTOMER_SEARCH] Customer selection cleared');
    }
  };

  return (
    <div className="relative" ref={searchRef}>
      <Label htmlFor="customerSearch">
        Tìm kiếm hoặc tạo khách hàng {required && '*'}
      </Label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          id="customerSearch"
          value={searchTerm}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={placeholder}
          className="pl-10"
          required={required}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          </div>
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {customers.length > 0 ? (
            <>
              {customers.map((customer) => (
                <div
                  key={customer._id}
                  className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleCustomerSelect(customer)}
                >
                  <div className="flex items-center space-x-3">
                    {customer.clientType === 'corporate' ? (
                      <Building className="h-4 w-4 text-blue-500" />
                    ) : (
                      <User className="h-4 w-4 text-green-500" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{customer.name}</div>
                      <div className="text-sm text-gray-500">{customer.email}</div>
                      {customer.phone && (
                        <div className="text-sm text-gray-500">{customer.phone}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="px-4 py-3 text-gray-500 text-center">
              Không tìm thấy khách hàng nào
            </div>
          )}
          
          {/* Create New Option */}
          <div
            className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-t-2 border-blue-100 bg-blue-25"
            onClick={handleCreateNew}
          >
            <div className="flex items-center space-x-3">
              <Plus className="h-4 w-4 text-blue-600" />
              <div className="text-blue-600 font-medium">
                + Tạo khách hàng mới "{searchTerm}"
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Customer Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo khách hàng mới</DialogTitle>
            <DialogDescription>
              Nhập thông tin để tạo khách hàng mới
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="newCustomerName">Tên khách hàng *</Label>
              <Input
                id="newCustomerName"
                value={newCustomerData.name}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nhập tên khách hàng"
                required
              />
            </div>

            <div>
              <Label htmlFor="newCustomerEmail">Email *</Label>
              <Input
                id="newCustomerEmail"
                type="email"
                value={newCustomerData.email}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Nhập email khách hàng"
                required
              />
            </div>

            <div>
              <Label htmlFor="newCustomerPhone">Số điện thoại</Label>
              <Input
                id="newCustomerPhone"
                value={newCustomerData.phone}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div>
              <Label htmlFor="newCustomerType">Loại khách hàng</Label>
              <Select
                value={newCustomerData.clientType}
                onValueChange={(value) => setNewCustomerData(prev => ({ ...prev, clientType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn loại khách hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Cá nhân</SelectItem>
                  <SelectItem value="corporate">Doanh nghiệp</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="newCustomerAddress">Địa chỉ</Label>
              <Textarea
                id="newCustomerAddress"
                value={newCustomerData.address}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Nhập địa chỉ khách hàng"
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="newCustomerNotes">Ghi chú</Label>
              <Textarea
                id="newCustomerNotes"
                value={newCustomerData.notes}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Nhập ghi chú (nếu có)"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateModal(false)}
              disabled={createLoading}
            >
              Hủy
            </Button>
            <Button
              onClick={handleCreateCustomer}
              disabled={createLoading}
            >
              {createLoading ? 'Đang tạo...' : 'Tạo khách hàng'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomerSearch;