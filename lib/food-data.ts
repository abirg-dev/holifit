export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fibre: number;
  unit: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export const INDIAN_FOODS: FoodItem[] = [
  // Breakfast
  { id: '1', name: 'Masala Dosa', calories: 250, protein: 4, carbs: 45, fats: 6, fibre: 3, unit: '1 medium', category: 'breakfast' },
  { id: '2', name: 'Idli (2 pcs)', calories: 120, protein: 4, carbs: 25, fats: 0.5, fibre: 2, unit: '2 pieces', category: 'breakfast' },
  { id: '3', name: 'Poha', calories: 180, protein: 3, carbs: 35, fats: 3, fibre: 2, unit: '1 cup', category: 'breakfast' },
  { id: '4', name: 'Aloo Paratha', calories: 280, protein: 6, carbs: 40, fats: 12, fibre: 4, unit: '1 piece', category: 'breakfast' },
  { id: '5', name: 'Upma', calories: 210, protein: 5, carbs: 38, fats: 4, fibre: 2, unit: '1 cup', category: 'breakfast' },
  { id: '18', name: 'Appam (2 pcs)', calories: 160, protein: 3, carbs: 32, fats: 2, fibre: 1, unit: '2 pieces', category: 'breakfast' },
  { id: '19', name: 'Moong Dal Chilla', calories: 150, protein: 10, carbs: 22, fats: 3, fibre: 5, unit: '1 piece', category: 'breakfast' },
  { id: '20', name: 'Paneer Paratha', calories: 320, protein: 14, carbs: 35, fats: 15, fibre: 3, unit: '1 piece', category: 'breakfast' },
  
  // Lunch/Dinner
  { id: '6', name: 'Butter Chicken', calories: 350, protein: 25, carbs: 8, fats: 25, fibre: 1, unit: '1 cup', category: 'lunch' },
  { id: '7', name: 'Palak Paneer', calories: 280, protein: 12, carbs: 10, fats: 20, fibre: 4, unit: '1 cup', category: 'lunch' },
  { id: '8', name: 'Dal Tadka', calories: 150, protein: 8, carbs: 22, fats: 5, fibre: 6, unit: '1 cup', category: 'lunch' },
  { id: '9', name: 'Roti (Tawa)', calories: 85, protein: 3, carbs: 15, fats: 1, fibre: 3, unit: '1 piece', category: 'lunch' },
  { id: '10', name: 'Naan', calories: 260, protein: 8, carbs: 45, fats: 6, fibre: 2, unit: '1 piece', category: 'lunch' },
  { id: '11', name: 'Chicken Biryani', calories: 550, protein: 35, carbs: 75, fats: 12, fibre: 4, unit: '1 plate', category: 'lunch' },
  { id: '12', name: 'Rajma Chawal', calories: 420, protein: 15, carbs: 70, fats: 8, fibre: 12, unit: '1 plate', category: 'lunch' },
  { id: '13', name: 'Paneer Tikka', calories: 220, protein: 18, carbs: 6, fats: 14, fibre: 2, unit: '6 pieces', category: 'lunch' },
  { id: '21', name: 'Matar Paneer', calories: 310, protein: 14, carbs: 12, fats: 22, fibre: 4, unit: '1 cup', category: 'lunch' },
  { id: '22', name: 'Dal Makhani', calories: 330, protein: 12, carbs: 35, fats: 16, fibre: 8, unit: '1 cup', category: 'lunch' },
  { id: '23', name: 'Chole Bhature', calories: 450, protein: 12, carbs: 65, fats: 22, fibre: 8, unit: '1 plate', category: 'lunch' },
  { id: '24', name: 'Fish Curry', calories: 240, protein: 28, carbs: 5, fats: 12, fibre: 1, unit: '1 cup', category: 'lunch' },
  { id: '25', name: 'Basmati Rice', calories: 205, protein: 4, carbs: 45, fats: 0.5, fibre: 1, unit: '1 cup', category: 'lunch' },
  
  // Snacks/Sides
  { id: '14', name: 'Samosa', calories: 260, protein: 4, carbs: 32, fats: 14, fibre: 2, unit: '1 piece', category: 'snack' },
  { id: '15', name: 'Gulab Jamun (1 pc)', calories: 150, protein: 2, carbs: 25, fats: 5, fibre: 0, unit: '1 piece', category: 'snack' },
  { id: '16', name: 'Mixed Veg Salad', calories: 45, protein: 1, carbs: 8, fats: 0, fibre: 4, unit: '1 cup', category: 'snack' },
  { id: '17', name: 'Curd/Yogurt', calories: 60, protein: 3, carbs: 5, fats: 4, fibre: 0, unit: '100g', category: 'snack' },
  { id: '26', name: 'Dhokla (2 pcs)', calories: 120, protein: 4, carbs: 20, fats: 3, fibre: 2, unit: '2 pieces', category: 'snack' },
  { id: '27', name: 'Chai (Milk & Sugar)', calories: 90, protein: 2, carbs: 12, fats: 4, fibre: 0, unit: '1 cup', category: 'snack' },
  { id: '28', name: 'Roasted Makhana', calories: 100, protein: 2, carbs: 15, fats: 4, fibre: 3, unit: '1 cup', category: 'snack' },
  { id: '29', name: 'Egg Curry (2 eggs)', calories: 250, protein: 18, carbs: 6, fats: 16, fibre: 1, unit: '1 cup', category: 'lunch' },
  { id: '30', name: 'Mutton Biryani', calories: 650, protein: 40, carbs: 70, fats: 25, fibre: 3, unit: '1 plate', category: 'lunch' },
  { id: '31', name: 'Veg Sandwich', calories: 220, protein: 6, carbs: 32, fats: 8, fibre: 4, unit: '2 slices', category: 'breakfast' },
  { id: '32', name: 'Medu Vada (2 pcs)', calories: 190, protein: 5, carbs: 22, fats: 12, fibre: 3, unit: '2 pieces', category: 'breakfast' },
  { id: '33', name: 'Besan Ladoo', calories: 180, protein: 3, carbs: 22, fats: 10, fibre: 1, unit: '1 piece', category: 'snack' },
  { id: '34', name: 'Bhindi Masala', calories: 120, protein: 3, carbs: 12, fats: 8, fibre: 5, unit: '1 cup', category: 'lunch' },
  { id: '35', name: 'Cucumber Raita', calories: 40, protein: 2, carbs: 5, fats: 1.5, fibre: 1, unit: '1 cup', category: 'snack' },
];

