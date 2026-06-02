using CandidatesPortal.Server.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Isopoh.Cryptography.Argon2;

namespace CandidatesPortal.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AuthController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class LoginRequest
        {
            public string Login { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Login == request.Login);

            if (user == null)
                return Unauthorized(new { success = false, message = "Неверный логин или пароль" });

            bool isValidPassword = Argon2.Verify(user.PasswordHash, request.Password);

            if (!isValidPassword)
                return Unauthorized(new { success = false, message = "Неверный логин или пароль" });

            return Ok(new { success = true, message = "Вход выполнен успешно", userId = user.Id });
        }
    }
}
