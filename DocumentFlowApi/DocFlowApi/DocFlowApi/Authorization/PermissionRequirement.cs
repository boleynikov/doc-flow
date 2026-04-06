using Microsoft.AspNetCore.Authorization;

namespace DocFlowApi.Authorization;

// 1. Само требование (просто хранит строку с названием права)
public class PermissionRequirement : IAuthorizationRequirement
{
    public string Permission { get; }
    public PermissionRequirement(string permission) => Permission = permission;
}

// 2. Обработчик, который лезет в Claims токена
public class PermissionHandler : AuthorizationHandler<PermissionRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, PermissionRequirement requirement)
    {
        // Ищем в токене клеймы с типом "permission"
        var permissions = context.User.FindAll("permission").Select(x => x.Value);

        if (permissions.Contains(requirement.Permission))
        {
            context.Succeed(requirement); // Доступ разрешен
        }

        return Task.CompletedTask;
    }
}