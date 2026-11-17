import Expense from "./expenseModel.js";
import Category from "./categoryModel.js";
import User from "./userModel.js";

Category.hasMany(Expense, { foreignKey: "categoryId" });
Expense.belongsTo(Category, { foreignKey: "categoryId" });

User.hasMany(Expense, { foreignKey: "userId" });
Expense.belongsTo(User, { foreignKey: "userId" });


User.hasMany(User,{
    as: "children",
    foreignKey: "parentId",
});

User.belongsTo(User,{
    as:"parent",
    foreignKey:"parentId"
})