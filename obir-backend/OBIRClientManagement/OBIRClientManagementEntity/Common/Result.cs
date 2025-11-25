namespace OBIRClientManagementEntity.Common;

/// <summary>
/// Generic result type for operation outcomes
/// </summary>
public class Result<T>
{
    public bool IsSuccess { get; init; }
    public T? Value { get; init; }
    public string Error { get; init; } = string.Empty;
    public List<string> Errors { get; init; } = new();

    public static Result<T> Success(T value) => new()
    {
        IsSuccess = true,
        Value = value
    };

    public static Result<T> Failure(string error) => new()
    {
        IsSuccess = false,
        Error = error,
        Errors = new List<string> { error }
    };

    public static Result<T> Failure(List<string> errors) => new()
    {
        IsSuccess = false,
        Error = string.Join("; ", errors),
        Errors = errors
    };
}

/// <summary>
/// Non-generic result type for operations without return values
/// </summary>
public class Result
{
    public bool IsSuccess { get; init; }
    public string Error { get; init; } = string.Empty;
    public List<string> Errors { get; init; } = new();

    public static Result Success() => new()
    {
        IsSuccess = true
    };

    public static Result Failure(string error) => new()
    {
        IsSuccess = false,
        Error = error,
        Errors = new List<string> { error }
    };

    public static Result Failure(List<string> errors) => new()
    {
        IsSuccess = false,
        Error = string.Join("; ", errors),
        Errors = errors
    };
}
