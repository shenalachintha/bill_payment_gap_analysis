using LECO.Analytics.Application.Interfaces;
using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

namespace LECO.Analytics.Infrastructure.Data
{
    public class LecoDbContext : DbContext, ILecoDbContext
    {
        public LecoDbContext(DbContextOptions<LecoDbContext> options) : base(options)
        {
        }

        public DbSet<Bill> Bills { get; set; } = null!;
        public DbSet<Payment> Payments { get; set; } = null!;
        public DbSet<User> Users { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
        }
    }
}
