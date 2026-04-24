from flask import Flask, render_template, request, jsonify
from models import db, Task, Session
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///pomodoro.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/tasks', methods=['GET', 'POST'])
def manage_tasks():
    if request.method == 'POST':
        data = request.json
        new_task = Task(content=data['content'])
        db.session.add(new_task)
        db.session.commit()
        return jsonify({'id': new_task.id, 'content': new_task.content, 'is_completed': new_task.is_completed}), 201
    
    tasks = Task.query.order_by(Task.created_at.asc()).all()
    return jsonify([{ 'id': t.id, 'content': t.content, 'is_completed': t.is_completed } for t in tasks])

@app.route('/api/tasks/<int:task_id>', methods=['PATCH', 'DELETE'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    if request.method == 'DELETE':
        db.session.delete(task)
        db.session.commit()
        return jsonify({'result': 'success'}), 200
    
    data = request.json
    task.is_completed = data.get('is_completed', task.is_completed)
    db.session.commit()
    return jsonify({'id': task.id, 'is_completed': task.is_completed})

@app.route('/api/sessions', methods=['POST'])
def log_session():
    data = request.json
    new_session = Session(duration=data['duration'], type=data['type'])
    db.session.add(new_session)
    db.session.commit()
    return jsonify({'id': new_session.id}), 201

@app.route('/api/stats', methods=['GET'])
def get_stats():
    sessions = Session.query.all()
    total_pomodoros = len([s for s in sessions if s.type == 'work'])
    total_time = sum([s.duration for s in sessions if s.type == 'work']) // 60 # in minutes
    return jsonify({
        'total_pomodoros': total_pomodoros,
        'total_time_minutes': total_time
    })

if __name__ == '__main__':
    app.run(debug=True)
