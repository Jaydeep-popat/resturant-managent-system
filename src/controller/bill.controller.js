import { Bill } from '../models/bill.model.js';
import { Food } from '../models/food.model.js';
import { ApiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const calculateBill = asyncHandler(async (req, res) => {
    const { items, tax_rate = 0, discount_amount = 0, customer_name } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(400, "Bill must contain at least one item");
    }
    
    // Validate and fetch food items
    const foodIds = items.map(item => item.food_id);
    const foods = await Food.findMultipleByIds(foodIds);
    
    if (foods.length !== foodIds.length) {
        throw new ApiError(404, "One or more food items not found");
    }
    
    // Calculate bill details
    let subtotal = 0;
    const billItems = [];
    
    for (const item of items) {
        const food = foods.find(f => f.id === item.food_id);
        if (!food) {
            throw new ApiError(404, `Food item with ID ${item.food_id} not found`);
        }
        
        if (!food.is_available) {
            throw new ApiError(400, `Food item "${food.name}" is not available`);
        }
        
        const quantity = parseInt(item.quantity);
        const price = parseFloat(item.price || food.price);
        const itemTotal = quantity * price;
        
        billItems.push({
            food_id: food.id,
            food_name: food.name,
            quantity: quantity,
            price: price,
            total: itemTotal
        });
        
        subtotal += itemTotal;
    }
    
    // Calculate tax and total
    const tax_amount = subtotal * (tax_rate / 100);
    const total_amount = subtotal + tax_amount - discount_amount;
    
    const billCalculation = {
        customer_name: customer_name || null,
        items: billItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax_rate: tax_rate,
        tax_amount: parseFloat(tax_amount.toFixed(2)),
        discount_amount: parseFloat(discount_amount.toFixed(2)),
        total_amount: parseFloat(total_amount.toFixed(2)),
        item_count: billItems.length,
        total_quantity: billItems.reduce((sum, item) => sum + item.quantity, 0)
    };
    
    return res.status(200).json(
        new apiResponse(200, billCalculation, "Bill calculated successfully")
    );
});

export const createBill = asyncHandler(async (req, res) => {
    const { 
        items, 
        customer_name, 
        tax_rate = 0, 
        discount_amount = 0, 
        payment_method = 'cash' 
    } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(400, "Bill must contain at least one item");
    }
    
    // Validate and fetch food items
    const foodIds = items.map(item => item.food_id);
    const foods = await Food.findMultipleByIds(foodIds);
    
    if (foods.length !== foodIds.length) {
        throw new ApiError(404, "One or more food items not found");
    }
    
    // Calculate bill details
    let subtotal = 0;
    const billItems = [];
    
    for (const item of items) {
        const food = foods.find(f => f.id === item.food_id);
        if (!food) {
            throw new ApiError(404, `Food item with ID ${item.food_id} not found`);
        }
        
        if (!food.is_available) {
            throw new ApiError(400, `Food item "${food.name}" is not available`);
        }
        
        const quantity = parseInt(item.quantity);
        const price = parseFloat(item.price || food.price);
        const itemTotal = quantity * price;
        
        billItems.push({
            food_id: food.id,
            food_name: food.name,
            category_name: food.category_name,
            quantity: quantity,
            price: price,
            total: itemTotal
        });
        
        subtotal += itemTotal;
    }
    
    // Calculate tax and total
    const tax_amount = subtotal * (tax_rate / 100);
    const total_amount = subtotal + tax_amount - discount_amount;
    
    // Generate bill number
    const bill_number = await Bill.generateBillNumber();
    
    // Create bill
    const bill = await Bill.create({
        bill_number,
        customer_name,
        items: billItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax_amount: parseFloat(tax_amount.toFixed(2)),
        discount_amount: parseFloat(discount_amount.toFixed(2)),
        total_amount: parseFloat(total_amount.toFixed(2)),
        payment_method,
        status: 'pending',
        created_by: req.user?.id
    });
    
    if (!bill) {
        throw new ApiError(500, "Failed to create bill");
    }
    
    return res.status(201).json(
        new apiResponse(201, bill, "Bill created successfully")
    );
});

export const getAllBills = asyncHandler(async (req, res) => {
    const { limit, offset } = req.pagination;
    const filters = {};
    
    // Extract filters from query parameters
    if (req.query.status) filters.status = req.query.status;
    if (req.query.payment_method) filters.payment_method = req.query.payment_method;
    if (req.query.created_by) filters.created_by = req.query.created_by;
    if (req.query.date_from) filters.date_from = req.query.date_from;
    if (req.query.date_to) filters.date_to = req.query.date_to;
    if (req.query.min_amount) filters.min_amount = parseFloat(req.query.min_amount);
    if (req.query.max_amount) filters.max_amount = parseFloat(req.query.max_amount);
    
    const bills = await Bill.getAll(filters, limit, offset);
    const total = await Bill.count(filters);
    
    return res.status(200).json(
        new apiResponse(200, {
            bills,
            pagination: {
                total,
                page: req.pagination.page,
                limit: req.pagination.limit,
                totalPages: Math.ceil(total / limit)
            },
            filters
        }, "Bills fetched successfully")
    );
});

export const getBillById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const bill = await Bill.findById(id);
    if (!bill) {
        throw new ApiError(404, "Bill not found");
    }
    
    return res.status(200).json(
        new apiResponse(200, bill, "Bill fetched successfully")
    );
});

export const getBillByNumber = asyncHandler(async (req, res) => {
    const { billNumber } = req.params;
    
    const bill = await Bill.findByBillNumber(billNumber);
    if (!bill) {
        throw new ApiError(404, "Bill not found");
    }
    
    return res.status(200).json(
        new apiResponse(200, bill, "Bill fetched successfully")
    );
});

export const updateBillStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
        throw new ApiError(400, "Status is required");
    }
    
    if (!['pending', 'paid', 'cancelled'].includes(status)) {
        throw new ApiError(400, "Invalid status. Must be: pending, paid, or cancelled");
    }
    
    // Check if bill exists
    const existingBill = await Bill.findById(id);
    if (!existingBill) {
        throw new ApiError(404, "Bill not found");
    }
    
    const bill = await Bill.updateStatus(id, status);
    
    return res.status(200).json(
        new apiResponse(200, bill, "Bill status updated successfully")
    );
});

export const updateBill = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;
    
    // Check if bill exists
    const existingBill = await Bill.findById(id);
    if (!existingBill) {
        throw new ApiError(404, "Bill not found");
    }
    
    // Prevent updating certain fields
    delete updateData.bill_number;
    delete updateData.created_by;
    delete updateData.created_at;
    
    const bill = await Bill.updateById(id, updateData);
    
    return res.status(200).json(
        new apiResponse(200, bill, "Bill updated successfully")
    );
});

export const deleteBill = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Check if bill exists
    const bill = await Bill.findById(id);
    if (!bill) {
        throw new ApiError(404, "Bill not found");
    }
    
    await Bill.deleteById(id);
    
    return res.status(200).json(
        new apiResponse(200, {}, "Bill deleted successfully")
    );
});

export const getBillStats = asyncHandler(async (req, res) => {
    const filters = {};
    
    if (req.query.date_from) filters.date_from = req.query.date_from;
    if (req.query.date_to) filters.date_to = req.query.date_to;
    
    const stats = await Bill.getStats(filters);
    
    return res.status(200).json(
        new apiResponse(200, stats, "Bill statistics fetched successfully")
    );
});

export const getDailyStats = asyncHandler(async (req, res) => {
    const days = parseInt(req.query.days) || 30;
    
    const dailyStats = await Bill.getDailyStats(days);
    
    return res.status(200).json(
        new apiResponse(200, {
            daily_stats: dailyStats,
            period_days: days
        }, "Daily statistics fetched successfully")
    );
});