def twoSums(nums, target): 
	return next(([i, j] for i in range(len(nums)) for j in range(i+1, len(nums)) if nums[i]+nums[j]==target), [])  # user function
    

if __name__ == "__main__":
    n = int(input())
    nums = list(map(int, input().split()))
    target = int(input())
    result = twoSums(nums, target)
    print(" ".join(map(str, result)))