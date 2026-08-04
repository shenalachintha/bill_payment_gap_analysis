using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface ICustomerService
    {
        Task<CustomerProfileDto?> GetCustomerByAccountNoAsync(string accountNo);
        Task<IEnumerable<TransactionDto>> GetCustomerTransactionsAsync(string accountNo);
    }
}
