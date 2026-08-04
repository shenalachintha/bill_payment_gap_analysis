using System.Threading.Tasks;
using LECO.Analytics.Domain.Entities;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<User?> GetByUsernameAsync(string username);
        Task AddUserAsync(User user);
    }
}
