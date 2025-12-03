// controllers/employeeController.js

const pool = require('../config/db');

const createEmployee = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const {
      lastname,
      firstname,
      middlename,
      email,
      password,
      username,
      gender,
      birthdate,
      civilStatus,
      office,
      designation,
      employmentStatus,
    } = req.body;

    // Validation - check required fields
    if (!lastname || !firstname || !email || !username || !birthdate) {
      return res.status(400).json({
        success: false,
        message: 'Last name, first name, email, username, and birthdate are required',
      });
    }

    const [userExists] = await connection.query(
      'SELECT id FROM users WHERE username = ? LIMIT 1',
      [username]
    );

    if (userExists.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Username already exist.'
      });
    }

    // const [emailExists] = await connection.query(
    //   'SELECT id FROM users WHERE email = ? LIMIT 1',
    //   [email]
    // );

    // if (emailExists.length > 0) {
    //   return res.status(409).json({
    //     success: false,
    //     message: 'Email already exist.'
    //   });
    // }


    // Generate default password from birthdate (remove hyphens)
    // Expected format: YYYY-MM-DD -> YYYYMMDD
    const defaultPassword = birthdate.replace(/-/g, '');

    // Use provided password or default to birthdate format
    const finalPassword = password || defaultPassword;

    // Start transaction
    await connection.beginTransaction();

    // Step 1: Create user in users table
    const [userResult] = await connection.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, finalPassword, 'USER']
    );

    const userId = userResult.insertId;

    // Step 2: Create employee with user_id
    const [employeeResult] = await connection.query(
      `INSERT INTO employees 
       (user_id, lastname, firstname, middlename, email, password, gender, birthdate, civilStatus, office, designation, employmentStatus) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        lastname,
        firstname,
        middlename,
        email,
        finalPassword,
        gender || 'FEMALE',
        birthdate,
        civilStatus || 'SINGLE',
        office,
        designation,
        employmentStatus || 'PERMANENT',
      ]
    );

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Employee and user created successfully',
      data: {
        id: employeeResult.insertId,
        user_id: userId,
        username,
        lastname,
        firstname,
        middlename,
        email,
        gender: gender || 'FEMALE',
        birthdate,
        civilStatus: civilStatus || 'SINGLE',
        office,
        designation,
        employmentStatus: employmentStatus || 'PERMANENT',
        password: finalPassword,
      },
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    res.status(500).json({
      success: false,
      message: 'Error creating employee',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

const getAllEmployees = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const [employees] = await connection.query(
      'SELECT id, user_id, lastname, firstname, middlename, email, gender, birthdate, civilStatus, office, designation, employmentStatus FROM employees'
    );

    res.status(200).json({
      success: true,
      message: 'Employees retrieved successfully',
      data: employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving employees',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

const getEmployeeById = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;

    const [employee] = await connection.query(
      'SELECT id, user_id, lastname, firstname, middlename, email, gender, birthdate, civilStatus, office, designation, employmentStatus FROM employees WHERE id = ?',
      [id]
    );

    if (employee.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee retrieved successfully',
      data: employee[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving employee',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

const updateEmployee = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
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
    } = req.body;

    // Build dynamic update query based on provided fields
    const updateFields = [];
    const updateValues = [];

    if (lastname !== undefined) {
      updateFields.push('lastname = ?');
      updateValues.push(lastname);
    }
    if (firstname !== undefined) {
      updateFields.push('firstname = ?');
      updateValues.push(firstname);
    }
    if (middlename !== undefined) {
      updateFields.push('middlename = ?');
      updateValues.push(middlename);
    }
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (password !== undefined) {
      updateFields.push('password = ?');
      updateValues.push(password);
    }
    if (gender !== undefined) {
      updateFields.push('gender = ?');
      updateValues.push(gender);
    }
    if (birthdate !== undefined) {
      updateFields.push('birthdate = ?');
      updateValues.push(birthdate);
    }
    if (civilStatus !== undefined) {
      updateFields.push('civilStatus = ?');
      updateValues.push(civilStatus);
    }
    if (office !== undefined) {
      updateFields.push('office = ?');
      updateValues.push(office);
    }
    if (designation !== undefined) {
      updateFields.push('designation = ?');
      updateValues.push(designation);
    }
    if (employmentStatus !== undefined) {
      updateFields.push('employmentStatus = ?');
      updateValues.push(employmentStatus);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    updateValues.push(id);

    await connection.query(
      `UPDATE employees SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating employee',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

const deleteEmployee = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;

    // Delete employee first
    const [deleteResult] = await connection.query(
      'DELETE FROM employees WHERE id = ?',
      [id]
    );

    if (deleteResult.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting employee',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};