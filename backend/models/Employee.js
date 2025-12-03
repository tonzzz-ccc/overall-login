const pool = require('../config/db');

const Employee = {
  // Get all employees
  getAll: async () => {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query('SELECT * FROM employees');
      return rows;
    } finally {
      connection.release();
    }
  },

  // Get employee by ID
  getById: async (id) => {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        'SELECT * FROM employees WHERE id = ?',
        [id]
      );
      return rows[0];
    } finally {
      connection.release();
    }
  },

  // Create new employee
  create: async (employeeData) => {
    const connection = await pool.getConnection();
    try {
      const {
        lastname,
        firstname,
        middlename,
        email,
        password,
        gender,
        birthdate,
        civilStatus,
        office,
        designation,
        employmentStatus,
      } = employeeData;

      const [result] = await connection.query(
        `INSERT INTO employees 
         (lastname, firstname, middlename, email, password, gender, birthdate, civilStatus, office, designation, employmentStatus) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          lastname,
          firstname,
          middlename,
          email,
          password,
          gender,
          birthdate,
          civilStatus,
          office,
          designation,
          employmentStatus,
        ]
      );

      return {
        id: result.insertId,
        ...employeeData,
      };
    } finally {
      connection.release();
    }
  },

  // Update employee
  update: async (id, employeeData) => {
    const connection = await pool.getConnection();
    try {
      const fields = Object.keys(employeeData)
        .map((key) => `${key} = ?`)
        .join(', ');
      const values = [...Object.values(employeeData), id];

      await connection.query(`UPDATE employees SET ${fields} WHERE id = ?`, values);
      return { id, ...employeeData };
    } finally {
      connection.release();
    }
  },

  // Delete employee
  delete: async (id) => {
    const connection = await pool.getConnection();
    try {
      await connection.query('DELETE FROM employees WHERE id = ?', [id]);
      return { message: 'Employee deleted successfully' };
    } finally {
      connection.release();
    }
  },
};

module.exports = Employee;