using System;
using System.IO;
using System.Reflection;
using System.Text;
using LECO.Analytics.Application.Interfaces;
using LECO.Analytics.Application.MappingProfiles;
using LECO.Analytics.Application.Services;
using LECO.Analytics.Infrastructure.Data;
using LECO.Analytics.Infrastructure.Repositories;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

namespace LECO.Analytics.API.Extensions
{
    public static class ServiceExtensions
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services, IConfiguration configuration)
        {
            // Database Context
            var connectionString = configuration.GetConnectionString("DefaultConnection");
            services.AddDbContext<LecoDbContext>(options =>
                options.UseSqlServer(connectionString));

            services.AddScoped<ILecoDbContext>(provider => provider.GetRequiredService<LecoDbContext>());

            // AutoMapper
            services.AddAutoMapper(typeof(MappingProfile));

            // Repositories
            services.AddScoped<IUserRepository, UserRepository>();

            // Application Services DI
            services.AddScoped<IPaymentGapCategoryService, PaymentGapCategoryService>();
            services.AddScoped<IDashboardService, DashboardService>();
            services.AddScoped<ICustomerService, CustomerService>();
            services.AddScoped<IReportService, ReportService>();
            services.AddScoped<IAuthService, AuthService>();

            // JWT Authentication Setup
            var secretKey = configuration["JwtSettings:Secret"]
                ?? "LECO_BILL_PAYMENT_GAP_ANALYTICS_SECRET_KEY_2026_ENTERPRISE_SECURE_TOKEN_MIN_32_BYTES";
            var key = Encoding.UTF8.GetBytes(secretKey);

            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.RequireHttpsMetadata = false;
                options.SaveToken = true;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidIssuer = configuration["JwtSettings:Issuer"] ?? "LECO.Analytics.API",
                    ValidateAudience = true,
                    ValidAudience = configuration["JwtSettings:Audience"] ?? "LECO.Analytics.Client",
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                };
            });

            services.AddAuthorization();

            // Swagger with JWT Bearer Security & XML Comments
            services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "LECO Customer Bill Payment Gap Analytics API",
                    Version = "v1",
                    Description = "Enterprise Web API for LECO Bill Payment Gap Analysis and Customer Payment Behavior Analytics"
                });

                var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
                var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
                if (File.Exists(xmlPath))
                {
                    c.IncludeXmlComments(xmlPath);
                }

                c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.ApiKey,
                    Scheme = "Bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = "Enter 'Bearer' [space] and then your valid JWT token.\r\n\r\nExample: \"Bearer eyJhbGci...\""
                });

                c.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        Array.Empty<string>()
                    }
                });
            });

            // CORS Policy
            services.AddCors(options =>
            {
                options.AddPolicy("AllowAll", builder =>
                {
                    builder.AllowAnyOrigin()
                           .AllowAnyMethod()
                           .AllowAnyHeader();
                });
            });

            return services;
        }
    }
}
