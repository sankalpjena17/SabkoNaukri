package com.sabkonaukri.config;

import com.sabkonaukri.domain.entity.Company;
import com.sabkonaukri.domain.entity.Job;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.JobType;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.repository.CompanyRepository;
import com.sabkonaukri.repository.JobRepository;
import com.sabkonaukri.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

        private final UserRepository userRepository;
        private final CompanyRepository companyRepository;
        private final JobRepository jobRepository;
        private final PasswordEncoder passwordEncoder;
        private final boolean seedEnabled;

        public DataInitializer(UserRepository userRepository, CompanyRepository companyRepository,
                        JobRepository jobRepository, PasswordEncoder passwordEncoder,
                        @Value("${app.seed.enabled:true}") boolean seedEnabled) {
                this.userRepository = userRepository;
                this.companyRepository = companyRepository;
                this.jobRepository = jobRepository;
                this.passwordEncoder = passwordEncoder;
                this.seedEnabled = seedEnabled;
        }

        @Override
        public void run(String... args) throws Exception {
                if (!seedEnabled) {
                        return;
                }

                if (userRepository.count() == 0) {
                        // Create Users
                        User candidate = User.builder()
                                        .fullName("John Doe")
                                        .email("candidate@test.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.CANDIDATE)
                                        .isActive(true)
                                        .build();
                        userRepository.save(candidate);

                        User recruiter = User.builder()
                                        .fullName("Jane Smith")
                                        .email("recruiter@test.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.RECRUITER)
                                        .isActive(true)
                                        .build();
                        userRepository.save(recruiter);

                        // Create Companies
                        Company tcs = Company.builder().name("TCS").description("Global IT Services").industry("IT")
                                        .location("Mumbai").build();
                        Company amazon = Company.builder().name("Amazon").description("E-commerce & Cloud")
                                        .industry("Tech").location("Bangalore").build();
                        Company google = Company.builder().name("Google").description("Search & Cloud").industry("Tech")
                                        .location("Hyderabad").build();
                        Company microsoft = Company.builder().name("Microsoft").description("Software & AI")
                                        .industry("Tech").location("Noida").build();
                        Company meta = Company.builder().name("Meta").description("Social Media & Metaverse")
                                        .industry("Tech").location("Bangalore").build();
                        Company netflix = Company.builder().name("Netflix").description("Streaming & Content")
                                        .industry("Entertainment").location("Mumbai").build();
                        Company apple = Company.builder().name("Apple").description("Consumer Electronics")
                                        .industry("Tech").location("Hyderabad").build();
                        Company zomato = Company.builder().name("Zomato").description("Food Delivery")
                                        .industry("Consumer Tech").location("Gurgaon").build();
                        Company swiggy = Company.builder().name("Swiggy").description("Hyperlocal Delivery")
                                        .industry("Logistics").location("Bangalore").build();
                        Company flipkart = Company.builder().name("Flipkart").description("E-commerce")
                                        .industry("Retail").location("Bangalore").build();

                        companyRepository.saveAll(Arrays.asList(tcs, amazon, google, microsoft, meta, netflix, apple,
                                        zomato, swiggy, flipkart));

                        // Create Jobs
                        jobRepository.save(Job.builder().title("Software Engineer")
                                        .description("Java/Spring Boot developer").company(tcs).location("Mumbai")
                                        .salaryMin(600000.0).salaryMax(1200000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Frontend Developer")
                                        .description("React & Next.js specialist").company(amazon).location("Bangalore")
                                        .salaryMin(1800000.0).salaryMax(3000000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Cloud Architect")
                                        .description("GCP infrastructure management").company(google)
                                        .location("Hyderabad").salaryMin(2500000.0).salaryMax(4500000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("SDE II - Backend").description("C# & Azure expert")
                                        .company(microsoft).location("Noida").salaryMin(2200000.0).salaryMax(3800000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Fullstack Developer")
                                        .description("Node.js & React developer").company(meta).location("Bangalore")
                                        .salaryMin(2000000.0).salaryMax(3500000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Senior UI Engineer")
                                        .description("Modern web UI architect").company(netflix).location("Mumbai")
                                        .salaryMin(2800000.0).salaryMax(5000000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("iOS Developer").description("Swift & Swift UI expert")
                                        .company(apple).location("Hyderabad").salaryMin(2400000.0).salaryMax(4200000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Product Designer").description("Figma & UX specialist")
                                        .company(zomato).location("Gurgaon").salaryMin(1200000.0).salaryMax(2500000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Data Scientist").description("ML & Python expert")
                                        .company(swiggy).location("Bangalore").salaryMin(1500000.0).salaryMax(2800000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("DevOps Engineer")
                                        .description("AWS & Kubernetes specialist").company(flipkart)
                                        .location("Bangalore").salaryMin(1800000.0).salaryMax(3200000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());

                        // Adding more to reach ~20
                        jobRepository.save(Job.builder().title("Java Developer")
                                        .description("Core Java & Spring expert").company(tcs).location("Pune")
                                        .salaryMin(500000.0).salaryMax(900000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Python Developer")
                                        .description("Django & Flask developer").company(google).location("Bangalore")
                                        .salaryMin(2000000.0).salaryMax(3500000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("QA Lead").description("Automation testing expert")
                                        .company(microsoft).location("Hyderabad").salaryMin(1500000.0)
                                        .salaryMax(2500000.0).jobType(JobType.FULL_TIME).status("ACTIVE")
                                        .postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Mobile Flutter Dev")
                                        .description("Dart & Flutter specialist").company(amazon).location("Gurgaon")
                                        .salaryMin(1400000.0).salaryMax(2200000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Security Analyst").description("Cybersecurity & Audit")
                                        .company(apple).location("Noida").salaryMin(1800000.0).salaryMax(3000000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Database Admin")
                                        .description("PostgreSQL & Oracle expert").company(tcs).location("Chennai")
                                        .salaryMin(800000.0).salaryMax(1500000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Marketing Manager")
                                        .description("Digital marketing lead").company(zomato).location("Delhi")
                                        .salaryMin(1000000.0).salaryMax(1800000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("HR Specialist").description("Talent acquisition expert")
                                        .company(swiggy).location("Mumbai").salaryMin(900000.0).salaryMax(1600000.0)
                                        .jobType(JobType.FULL_TIME).status("ACTIVE").postedBy(recruiter)
                                        .postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("System Administrator")
                                        .description("Linux & Network expert").company(microsoft).location("Bangalore")
                                        .salaryMin(1200000.0).salaryMax(2000000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                        jobRepository.save(Job.builder().title("Content Strategist")
                                        .description("Creative content lead").company(netflix).location("Noida")
                                        .salaryMin(1500000.0).salaryMax(2500000.0).jobType(JobType.FULL_TIME)
                                        .status("ACTIVE").postedBy(recruiter).postedDate(LocalDateTime.now()).build());
                }
        }
}
