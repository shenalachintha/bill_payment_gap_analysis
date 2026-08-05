using System.Threading;
using System.Threading.Tasks;
using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LECO.Analytics.Application.Interfaces
{
    public interface ILecoDbContext
    {
        DbSet<Bill> Bills { get; }
        DbSet<Payment> Payments { get; }
        DbSet<User> Users { get; }
        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
