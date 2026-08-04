using System.Threading.Tasks;
using LECO.Analytics.Application.Interfaces;
using LECO.Analytics.Domain.Entities;
using LECO.Analytics.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LECO.Analytics.Infrastructure.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly LecoDbContext _context;

        public UserRepository(LecoDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Username.ToLower() == username.ToLower() && u.IsActive);
        }

        public async Task AddUserAsync(User user)
        {
            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();
        }
    }
}
