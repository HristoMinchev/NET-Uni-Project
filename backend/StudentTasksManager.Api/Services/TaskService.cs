using Microsoft.EntityFrameworkCore;
using StudentTasksManager.Api.Data;
using StudentTasksManager.Api.DTOs;
using StudentTasksManager.Api.Models;

namespace StudentTasksManager.Api.Services;

public class TaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StudentTaskDto>> GetAllTasksAsync(int userId)
    {
        var tasks = await _context.Tasks
            .Where(t => t.UserId == userId)
            .ToListAsync();

        return tasks.Select(t => new StudentTaskDto(
            t.Id, t.Title, t.Description, t.IsCompleted, t.DueDate, t.CreatedAt, t.Type.ToString()
        ));
    }

    public async Task<StudentTaskDto?> GetTaskByIdAsync(int id, int userId)
    {
        var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return null;

        return new StudentTaskDto(
            task.Id, task.Title, task.Description, task.IsCompleted, task.DueDate, task.CreatedAt, task.Type.ToString()
        );
    }

    public async Task<StudentTaskDto> CreateTaskAsync(CreateTaskDto dto, int userId)
    {
        Enum.TryParse<ItemType>(dto.Type, true, out var itemType);

        var task = new StudentTask
        {
            Title = dto.Title,
            Description = dto.Description,
            DueDate = dto.DueDate,
            Type = itemType,
            UserId = userId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        return new StudentTaskDto(
            task.Id, task.Title, task.Description, task.IsCompleted, task.DueDate, task.CreatedAt, task.Type.ToString()
        );
    }

    public async Task<StudentTaskDto?> UpdateTaskAsync(int id, UpdateTaskDto dto, int userId)
    {
        var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return null;

        Enum.TryParse<ItemType>(dto.Type, true, out var itemType);

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.IsCompleted = dto.IsCompleted;
        task.DueDate = dto.DueDate;
        task.Type = itemType;

        await _context.SaveChangesAsync();

        return new StudentTaskDto(
            task.Id, task.Title, task.Description, task.IsCompleted, task.DueDate, task.CreatedAt, task.Type.ToString()
        );
    }

    public async Task<bool> DeleteTaskAsync(int id, int userId)
    {
        var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (task == null) return false;

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return true;
    }
}