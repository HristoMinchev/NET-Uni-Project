import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  
  const [activeTab, setActiveTab] = useState('Task');

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await api.get('/tasks');
      setItems(response.data);
    } catch (error) {
      console.error("Error loading elements:", error);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!title || !dueDate) {
      alert("Please fill in the title and date/time!");
      return;
    }

    try {
      await api.post('/tasks', {
        title,
        description,
        dueDate: dueDate,
        type: activeTab
      });

      setTitle('');
      setDescription('');
      setDueDate('');
      fetchItems();
    } catch (error) {
      console.error("Error creating item:", error);
    }
  };

  const handleToggleComplete = async (item) => {
    try {
      await api.put(`/tasks/${item.id}`, {
        title: item.title,
        description: item.description,
        isCompleted: !item.isCompleted,
        dueDate: item.dueDate,
        type: item.type
      });
      fetchItems();
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchItems();
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDay(null);
  };

  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const firstDayIndex = () => {
    const day = new Date(currentYear, currentMonth, 1).getDay();
    return day === 0 ? 6 : day - 1; 
  };

  const buildCalendarCells = () => {
    const cells = [];
    const offset = firstDayIndex();

    for (let i = 0; i < offset; i++) {
      cells.push({ day: null, key: `empty-${i}` });
    }

    for (let d = 1; d <= totalDaysInMonth; d++) {
      cells.push({ day: d, key: `day-${d}` });
    }
    return cells;
  };

  const getItemsForDay = (day) => {
    if (!day) return [];
    return items.filter(item => {
      const itemDate = new Date(item.dueDate);
      return itemDate.getFullYear() === currentYear &&
             itemDate.getMonth() === currentMonth &&
             itemDate.getDate() === day;
    });
  };

  const getStatusBadge = (item) => {
    if (item.isCompleted) {
      return <span className="badge badge-completed">Completed</span>;
    }
    const isOverdue = new Date(item.dueDate) < new Date();
    if (isOverdue) {
      return <span className="badge badge-overdue">Overdue</span>;
    }
    return <span className="badge badge-active">Active</span>;
  };

  const tabFilteredItems = items.filter(item => item.type === activeTab);
  const selectedDayItems = selectedDay ? getItemsForDay(selectedDay) : [];

  return (
    <div className="app-wrapper">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Student Dashboard</h1>
          <p>Logged in as: <strong>{user?.username}</strong></p>
        </div>
        <button onClick={logout} className="btn-logout">Logout</button>
      </header>

      <nav className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'Task' ? 'active' : ''}`}
          onClick={() => setActiveTab('Task')}
        >
          Tasks
        </button>
        <button 
          className={`tab-btn ${activeTab === 'Exam' ? 'active' : ''}`}
          onClick={() => setActiveTab('Exam')}
        >
          Exams
        </button>
        <button 
          className={`tab-btn ${activeTab === 'Calendar' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('Calendar');
            setSelectedDay(new Date().getDate());
          }}
        >
          Calendar
        </button>
      </nav>

      {activeTab === 'Calendar' ? (
        <div className="calendar-dashboard-grid">
          <div className="panel">
            <div className="calendar-wrapper">
              <h2 className="panel-title">Monthly View</h2>
              
              <div className="calendar-controls">
                <button onClick={handlePrevMonth} className="btn-nav">Prev</button>
                <h3>
                  {currentDate.toLocaleString('default', { month: 'long' })} {currentYear}
                </h3>
                <button onClick={handleNextMonth} className="btn-nav">Next</button>
              </div>

              <div className="calendar-grid-header">
                <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
              </div>

              <div className="calendar-month-grid">
                {buildCalendarCells().map((cell) => {
                  if (cell.day === null) {
                    return <div key={cell.key} className="calendar-cell empty-cell" />;
                  }

                  const cellItems = getItemsForDay(cell.day);
                  const isToday = 
                    new Date().getDate() === cell.day &&
                    new Date().getMonth() === currentMonth &&
                    new Date().getFullYear() === currentYear;

                  const isSelected = selectedDay === cell.day;

                  return (
                    <div 
                      key={cell.key} 
                      className={`calendar-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedDay(cell.day)}
                    >
                      <span className="cell-day-num">{cell.day}</span>
                      
                      <div className="cell-indicators">
                        {cellItems.some(i => i.type === 'Task') && <span className="indicator-dot dot-task" title="Task" />}
                        {cellItems.some(i => i.type === 'Exam') && <span className="indicator-dot dot-exam" title="Exam" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="panel">
            {selectedDay ? (
              <div className="selected-day-details">
                <h4>Agenda for {currentDate.toLocaleString('default', { month: 'short' })} {selectedDay}, {currentYear}</h4>
                {selectedDayItems.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>No tasks or exams due on this day.</p>
                ) : (
                  <div>
                    {selectedDayItems.map(item => (
                      <div key={item.id} className="day-item-row">
                        <p className="day-item-title">
                          {item.title} {item.isCompleted && '(Completed)'}
                        </p>
                        <span className={`badge ${
                          item.type === 'Task' ? 'badge-active' : 'badge-overdue'
                        }`}>
                          {item.type}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '40px 0' }}>Select a day on the calendar to view assignments.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="dashboard-grid">
          <div className="panel">
            <h2 className="panel-title">Add New {activeTab}</h2>
            <form onSubmit={handleAddItem}>
              <div className="form-group">
                <label>{activeTab} Title</label>
                <input 
                  type="text" 
                  placeholder={`e.g. Study for ${activeTab}`} 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Notes / Description</label>
                <textarea 
                  placeholder="Enter instructions, requirements, or notes..." 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label>Due Date</label>
                <input 
                  type="datetime-local" 
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary">Add {activeTab}</button>
            </form>
          </div>

          <div className="panel">
            <h2 className="panel-title">My {activeTab}s ({tabFilteredItems.length})</h2>
            
            {tabFilteredItems.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '40px 0' }}>
                No {activeTab.toLowerCase()}s recorded yet.
              </p>
            ) : (
              <div className="tasks-container">
                {tabFilteredItems.map(item => (
                  <div key={item.id} className={`task-card ${item.isCompleted ? 'completed' : ''}`}>
                    <div className="task-details">
                      <div className="task-header-row">
                        <p className="task-title">{item.title}</p>
                        {getStatusBadge(item)}
                      </div>
                      {item.description && <p className="task-desc">{item.description}</p>}
                      <div className="task-meta">
                        <span className="task-date">
                        Due: {new Date(item.dueDate).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="action-buttons">
                      <button 
                        className={`btn-action ${item.isCompleted ? 'btn-revert' : 'btn-complete'}`}
                        onClick={() => handleToggleComplete(item)}
                      >
                        {item.isCompleted ? 'Revert' : 'Complete'}
                      </button>
                      <button 
                        className="btn-action btn-delete" 
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}