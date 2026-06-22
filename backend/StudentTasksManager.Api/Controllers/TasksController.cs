using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentTasksManager.Api.DTOs;
using StudentTasksManager.Api.Services;

namespace StudentTasksManager.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly TaskService _taskService;

    public TasksController(TaskService taskService)
    {
        _taskService = taskService;
    }

    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? int.Parse(claim.Value) : 0;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<StudentTaskDto>>> GetTasks()
    {
        var tasks = await _taskService.GetAllTasksAsync(GetUserId());
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<StudentTaskDto>> GetTask(int id)
    {
        var task = await _taskService.GetTaskByIdAsync(id, GetUserId());
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult<StudentTaskDto>> CreateTask(CreateTaskDto dto)
    {
        var createdTask = await _taskService.CreateTaskAsync(dto, GetUserId());
        return CreatedAtAction(nameof(GetTask), new { id = createdTask.Id }, createdTask);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<StudentTaskDto>> UpdateTask(int id, UpdateTaskDto dto)
    {
        var updatedTask = await _taskService.UpdateTaskAsync(id, dto, GetUserId());
        if (updatedTask == null) return NotFound();
        return Ok(updatedTask);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var succeeded = await _taskService.DeleteTaskAsync(id, GetUserId());
        if (!succeeded) return NotFound();
        return NoContent();
    }
}