import { DataTypes, Model, Sequelize } from "sequelize";
import bcrypt from "bcrypt";
import { sequelize } from "../config/database.js";

class User extends Model {
  static async login(email, password) {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw new Error("User not found");
    }

    if (!(await bcrypt.compare(password, user.password))) {
      throw new Error("Invalid password");
    }

    return user;
  }

  static async getAllUsers() {
    return await User.findAll();
  }

  static async createUser(email, password, name) {
    const user = new User({ email, password, name });
    return await user.save();
  }

  static async getUserByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  static async getUserById(id) {
    return await User.findByPk(id);
  }

  static async updateUser(id, email, password, name) {
    const user = await this.getUserById(id);

    if (!user) {
      return null;
    }

    user.email = email;
    user.password = password;
    user.name = name;

    await user.save();
    return user;
  }

  static async deleteUser(id) {
    const user = await this.getUserById(id);

    if (!user) {
      return null;
    }

    await user.destroy();
    return true;
  }

  static async getAll() {
    return await User.getAllUsers();
  }
  static async create(email, password, name) {
    return await User.createUser(email, password, name);
  }
  static async getById(id) {
    return await User.getUserById(id);
  }
  static async update(id, email, password, name) {
    return await User.updateUser(id, email, password, name);
  }
  static async delete(id) {
    return await User.deleteUser(id);
  }

  static async getChildren(parentId) {
    return await User.findAll({
      where: { parentId }
    })
  }

  static async getParent(userId) {
    const user = await User.findByPk(userId);

    if (!user || !user.parentId) {
      return null;
    }

    return await User.findByPk(user.parentId);
  }

  static async linkChild(parentId, childId) {
    const child = await User.findByPk(childId);

    if (!child) {
      throw new Error("Child not found");
    }

    child.parentId = parentId;

    await child.save();

    return child;
  }

  static async unlinkChild(child) {
    const child = await User.findByPk(childId);

    if (!child) {
      throw new Error("Child not found");
    }

    child.parentId = null;

    await child.save();

    return child;

  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    role: {
      type: DataTypes.ENUM("PARENT", "CHILD"),
      allowNull: true
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "Users",
        key: "id"
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "User",
    hooks: {
      beforeSave: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  },
);

export default User;
