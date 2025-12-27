from flask import Flask, render_template, request, jsonify
from db import get_db_connection
import mysql.connector

app = Flask(__name__)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/students', methods=['GET'])
def get_students():
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    cursor = conn.cursor()

    cursor.execute('SELECT * FROM students ORDER BY created_at DESC')
    students = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(students)


@app.route('/api/students', methods=['POST'])
def add_student():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    course = data.get('course')

    if not name or not email or not course:
        return jsonify({'error': 'Missing required fields'}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    try:
        cursor = conn.cursor()
        cursor.execute('INSERT INTO students (name, email, course) VALUES (%s, %s, %s)', (name, email, course))
        conn.commit()
        new_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return jsonify({'id': new_id, 'name': name, 'email': email, 'course': course}), 201
    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


@app.route('/api/students/<int:id>', methods=['PUT'])
def update_student(id):
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    course = data.get('course')

    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    try:
        cursor = conn.cursor()
        cursor.execute('UPDATE students SET name = %s, email = %s, course = %s WHERE id = %s',
                       (name, email, course, id))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Student updated successfully'})
    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


@app.route('/api/students/<int:id>', methods=['DELETE'])
def delete_student(id):
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    try:
        cursor = conn.cursor()
        cursor.execute('DELETE FROM students WHERE id = %s', (id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Student deleted successfully'})
    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


if __name__ == '__main__':
    app.run(debug=True)
