namespace StudentTasksManager.Api.DTOs;

public record StudentTaskDto(
    int Id,
    string Title,
    string Description,
    bool IsCompleted,
    DateTime DueDate,
    DateTime CreatedAt,
    string Type
);

public record CreateTaskDto(
    string Title,
    string Description,
    DateTime DueDate,
    string Type
);

public record UpdateTaskDto(
    string Title,
    string Description,
    bool IsCompleted,
    DateTime DueDate,
    string Type
);